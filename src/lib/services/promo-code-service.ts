import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";

// Generic error for ALL validation failures - prevents information leakage
const GENERIC_ERROR = "Invalid or expired promo code";

interface DiscountResult {
  valid: true;
  promoCodeId: string;
  code: string;
  discountType: string;
  discountValue: number;
  discountAmount: number;
  originalAmount: number;
  finalAmount: number;
  description: string;
  sourceType: string;
  sourceId: string | null;
  singleUse: boolean;
  lockedEmail: string | null;
}

/**
 * Generate a hardship promo code locked to a specific applicant
 */
export async function generateHardshipCode(
  applicationId: string,
  email: string,
  firstName: string,
  lastName: string,
  dob: Date,
  packageId: string,
  packagePrice: number
): Promise<{ code: string; promoCodeId: string }> {
  // Generate code: HARD-YYYY-MMDDSS (date + random suffix)
  const now = new Date();
  const datePart = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
  const suffix = Math.random().toString(36).substring(2, 8).toUpperCase();
  const code = `HARD-${datePart}-${suffix}`;

  const promoCode = await prisma.promo_codes.create({
    data: {
      id: crypto.randomUUID(),
      code,
      name: `Hardship Grant - ${firstName} ${lastName}`,
      discountType: "FULL",
      discountValue: packagePrice,
      singleUse: true,
      maxUses: 1,
      lockedEmail: email.toLowerCase(),
      lockedFirstName: firstName,
      lockedLastName: lastName,
      lockedDob: dob,
      isActive: true,
      sourceType: "HARDSHIP",
      sourceId: applicationId,
      packageId,
      createdBy: "system",
    },
  });

  return { code, promoCodeId: promoCode.id };
}

/**
 * Validate a promo code - returns discount info or throws generic error
 */
export async function validateCode(
  code: string,
  packageId: string,
  memberEmail: string,
  memberFirstName?: string,
  memberLastName?: string
): Promise<DiscountResult> {
  const promoCode = await prisma.promo_codes.findUnique({
    where: { code: code.toUpperCase() },
  });

  if (!promoCode) {
    throw new Error(GENERIC_ERROR);
  }

  // Check active
  if (!promoCode.isActive) {
    throw new Error(GENERIC_ERROR);
  }

  // Check expiry
  if (promoCode.expiresAt && promoCode.expiresAt < new Date()) {
    throw new Error(GENERIC_ERROR);
  }

  // Check max uses
  if (promoCode.maxUses !== null && promoCode.currentUses >= promoCode.maxUses) {
    throw new Error(GENERIC_ERROR);
  }

  // Check package restriction
  if (promoCode.packageId && promoCode.packageId !== packageId) {
    throw new Error(GENERIC_ERROR);
  }

  // Check email lock (for hardship codes)
  if (promoCode.lockedEmail) {
    if (promoCode.lockedEmail !== memberEmail.toLowerCase()) {
      throw new Error(GENERIC_ERROR);
    }
    // Optionally verify name match
    if (promoCode.lockedFirstName && memberFirstName) {
      if (promoCode.lockedFirstName.toLowerCase() !== memberFirstName.toLowerCase()) {
        throw new Error(GENERIC_ERROR);
      }
    }
    if (promoCode.lockedLastName && memberLastName) {
      if (promoCode.lockedLastName.toLowerCase() !== memberLastName.toLowerCase()) {
        throw new Error(GENERIC_ERROR);
      }
    }
  }

  // Get package price for calculation
  const pkg = await prisma.ambassador_packages.findUnique({
    where: { id: packageId },
  });

  if (!pkg) {
    throw new Error(GENERIC_ERROR);
  }

  // Calculate discount
  let discountAmount = 0;
  let description = "";

  switch (promoCode.discountType) {
    case "FULL":
      discountAmount = pkg.price;
      description = "Hardship grant - full coverage";
      break;
    case "PERCENTAGE":
      discountAmount = Math.round((pkg.price * promoCode.discountValue) / 100);
      description = `${promoCode.discountValue}% off`;
      break;
    case "FIXED":
      discountAmount = Math.min(promoCode.discountValue, pkg.price);
      description = `$${(promoCode.discountValue / 100).toFixed(2)} off`;
      break;
  }

  const finalAmount = Math.max(0, pkg.price - discountAmount);

  return {
    valid: true,
    promoCodeId: promoCode.id,
    code: promoCode.code,
    discountType: promoCode.discountType,
    discountValue: promoCode.discountValue,
    discountAmount,
    originalAmount: pkg.price,
    finalAmount,
    description,
    sourceType: promoCode.sourceType,
    sourceId: promoCode.sourceId,
    singleUse: promoCode.singleUse,
    lockedEmail: promoCode.lockedEmail,
  };
}

/**
 * Redeem a promo code atomically with race-condition protection
 */
export async function redeemCode(
  promoCodeId: string,
  registrationId: string,
  discountApplied: number,
  existingTx?: Prisma.TransactionClient
): Promise<void> {
  const execute = async (tx: Prisma.TransactionClient) => {
    // Use raw SQL for atomic check-and-increment to prevent race conditions
    const result = await tx.$executeRaw`
      UPDATE promo_codes
      SET "currentUses" = "currentUses" + 1, "updatedAt" = NOW()
      WHERE id = ${promoCodeId}
        AND "isActive" = true
        AND ("maxUses" IS NULL OR "currentUses" < "maxUses")
    `;

    if (result === 0) {
      throw new Error(GENERIC_ERROR);
    }

    // Auto-deactivate when max uses reached (single-use hardship codes, limited promotions)
    await tx.$executeRaw`
      UPDATE promo_codes
      SET "isActive" = false, "updatedAt" = NOW()
      WHERE id = ${promoCodeId}
        AND "maxUses" IS NOT NULL
        AND "currentUses" >= "maxUses"
    `;

    // Create redemption record
    await tx.promo_redemptions.create({
      data: {
        id: crypto.randomUUID(),
        promoCodeId,
        registrationId,
        discountApplied,
      },
    });
  };

  if (existingTx) {
    await execute(existingTx);
  } else {
    await prisma.$transaction(execute);
  }
}

/**
 * Track failed attempt and auto-expire after threshold
 */
// In-memory failed attempt tracking (upgraded to Redis when available)
const failedAttemptMap = new Map<string, { count: number; resetAt: number }>();

export async function trackFailedAttempt(code: string): Promise<void> {
  try {
    const upperCode = code.toUpperCase();
    const now = Date.now();
    const entry = failedAttemptMap.get(upperCode);

    let count: number;
    if (!entry || entry.resetAt < now) {
      count = 1;
      failedAttemptMap.set(upperCode, { count: 1, resetAt: now + 86400000 }); // 24 hours
    } else {
      entry.count++;
      count = entry.count;
    }

    // Auto-expire the code after 10 failed attempts
    if (count >= 10) {
      await prisma.promo_codes.updateMany({
        where: { code: upperCode, isActive: true },
        data: { isActive: false, updatedAt: new Date() },
      });
    }
  } catch {
    // Silently ignore - don't leak info
  }
}

/**
 * Create a promotional promo code (admin)
 */
export async function createPromotionCode(
  code: string,
  discountType: string,
  discountValue: number,
  maxUses?: number,
  expiresAt?: Date,
  packageId?: string,
  name?: string,
  createdBy?: string
) {
  return prisma.promo_codes.create({
    data: {
      id: crypto.randomUUID(),
      code: code.toUpperCase(),
      name: name || `Promotion ${code}`,
      discountType,
      discountValue,
      singleUse: maxUses === 1,
      maxUses: maxUses || null,
      isActive: true,
      sourceType: "PROMOTION",
      expiresAt: expiresAt || null,
      packageId: packageId || null,
      createdBy: createdBy || null,
    },
  });
}
