import { NextRequest, NextResponse } from "next/server";
import { validateBody } from "@/lib/validations";
import { promoCodeValidateSchema } from "@/lib/validations/schemas";
import { validateCode, trackFailedAttempt } from "@/lib/services/promo-code-service";
import { checkRateLimit } from "@/lib/redis";

const GENERIC_ERROR = "Invalid or expired promo code";
const RATE_LIMIT_ERROR = "Too many attempts. Please try again later.";

// POST /api/promo-codes/validate
// Validate a promo code at checkout
export async function POST(request: NextRequest) {
  try {
    // Rate limit: 5 requests per minute per IP
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
      || request.headers.get("x-real-ip")
      || "unknown";

    const rateLimit = await checkRateLimit(
      `promo-validate:${ip}`,
      5,
      60
    ).catch(() => ({ allowed: true, remaining: 99, resetIn: 60 }));

    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: RATE_LIMIT_ERROR },
        { status: 429 }
      );
    }

    // Validate request body
    const validation = await validateBody(request, promoCodeValidateSchema);
    if ("error" in validation) {
      return validation.error;
    }

    const { code, packageId, memberEmail, memberFirstName, memberLastName } = validation.data;

    try {
      const result = await validateCode(code, packageId, memberEmail, memberFirstName, memberLastName);

      return NextResponse.json({
        valid: true,
        discountType: result.discountType,
        discountValue: result.discountValue,
        originalAmount: result.originalAmount,
        discountAmount: result.discountAmount,
        finalAmount: result.finalAmount,
        description: result.description,
      });
    } catch {
      // Track failed attempt for auto-expiry
      await trackFailedAttempt(code).catch(() => {});

      // Return generic error for ALL failure types
      return NextResponse.json(
        { error: GENERIC_ERROR, valid: false },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error("Promo code validation error:", error);
    return NextResponse.json(
      { error: "Validation failed" },
      { status: 500 }
    );
  }
}
