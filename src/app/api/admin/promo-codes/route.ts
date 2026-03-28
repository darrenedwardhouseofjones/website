import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";
import { validateBody } from "@/lib/validations";
import { promoCodeCreateSchema } from "@/lib/validations/schemas";

// GET /api/admin/promo-codes - List all promo codes
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const userRoles = await prisma.user_roles.findMany({
      where: { userId: session.user.id },
      include: { roles: true },
    });
    const isAdmin = userRoles.some((ur) => ur.roles.slug === "admin" || ur.roles.slug === "super-admin");
    if (!isAdmin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const codes = await prisma.promo_codes.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        redemptions: { select: { id: true, discountApplied: true, redeemedAt: true } },
      },
    });

    const formatted = codes.map((code) => ({
      id: code.id,
      code: code.code,
      name: code.name,
      discountType: code.discountType,
      discountValue: Number(code.discountValue),
      maxUses: code.maxUses,
      currentUses: code.currentUses,
      isActive: code.isActive,
      expiresAt: code.expiresAt?.toISOString() || null,
      lockedEmail: code.lockedEmail,
      sourceType: code.sourceType,
      packageId: code.packageId,
      createdAt: code.createdAt.toISOString(),
      redemptions: code.redemptions.map((r: { id: string; discountApplied: number; redeemedAt: Date }) => ({
        id: r.id,
        discountApplied: r.discountApplied,
        redeemedAt: r.redeemedAt.toISOString(),
      })),
    }));

    return NextResponse.json({ codes: formatted });
  } catch (error) {
    console.error("Failed to fetch promo codes:", error);
    return NextResponse.json({ error: "Failed to fetch promo codes" }, { status: 500 });
  }
}

// POST /api/admin/promo-codes - Create a new promo code
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const userRoles = await prisma.user_roles.findMany({
      where: { userId: session.user.id },
      include: { roles: true },
    });
    const isAdmin = userRoles.some((ur) => ur.roles.slug === "admin" || ur.roles.slug === "super-admin");
    if (!isAdmin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const validation = await validateBody(request, promoCodeCreateSchema);
    if ("error" in validation) return validation.error;

    const { code, name, discountType, discountValue, maxUses, expiresAt, packageId } = validation.data;

    // Check code uniqueness
    const existing = await prisma.promo_codes.findUnique({ where: { code } });
    if (existing) return NextResponse.json({ error: "Code already exists" }, { status: 400 });

    const promoCode = await prisma.promo_codes.create({
      data: {
        id: crypto.randomUUID(),
        code,
        name: name || code,
        discountType,
        discountValue,
        maxUses: maxUses || null,
        currentUses: 0,
        isActive: true,
        expiresAt: expiresAt ? new Date(expiresAt) : null,
        sourceType: "PROMOTION",
        packageId: packageId || null,
        updatedAt: new Date(),
      },
    });

    return NextResponse.json({ code: promoCode }, { status: 201 });
  } catch (error) {
    console.error("Failed to create promo code:", error);
    return NextResponse.json({ error: "Failed to create promo code" }, { status: 500 });
  }
}
