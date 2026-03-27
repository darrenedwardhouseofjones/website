import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkPortalDuplicate, isPortalConfigured } from "@/lib/services/portal-client-service";
import { validateSearchParams } from "@/lib/validations";
import { checkDuplicateSchema } from "@/lib/validations/schemas";

/**
 * Check if an email is already registered
 *
 * GET /api/ambassador/check-duplicate?email=xxx
 *
 * Checks both:
 * 1. Local database (Ambassador)
 * 2. Portal (if configured)
 *
 * Response:
 * {
 *   "exists": boolean,
 *   "source": "local" | "portal",
 *   "peaceAmbassadorNumber"?: string,
 *   "userName"?: string
 * }
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    // Validate email parameter with Zod
    const validation = validateSearchParams(searchParams, checkDuplicateSchema);

    if ('error' in validation) {
      return validation.error;
    }

    // Email is already normalized (lowercase) by schema
    const normalizedEmail = validation.data.email;

    // 1. Check local database
    const localProfile = await prisma.ambassadors.findFirst({
      where: {
        email: normalizedEmail,
      },
      select: {
        peaceAmbassadorNumber: true,
        firstName: true,
        lastName: true,
      },
    });

    if (localProfile) {
      return NextResponse.json({
        exists: true,
        source: "local",
        userName: `${localProfile.firstName} ${localProfile.lastName}`,
        peaceAmbassadorNumber: localProfile.peaceAmbassadorNumber,
        message: "This email is already registered on our website.",
      });
    }

    // 2. Check portal (if configured)
    if (isPortalConfigured()) {
      const portalCheck = await checkPortalDuplicate(normalizedEmail);

      if (portalCheck?.exists) {
        return NextResponse.json({
          exists: true,
          source: "portal",
          userName: portalCheck.userName,
          peaceAmbassadorNumber: portalCheck.peaceAmbassadorNumber,
          message: portalCheck.peaceAmbassadorNumber
            ? `This email is already registered as a Peace Ambassador (PA# ${portalCheck.peaceAmbassadorNumber}).`
            : "This email is already registered in our system.",
        });
      }
    }

    // 3. No duplicate found
    return NextResponse.json({
      exists: false,
    });
  } catch (error) {
    console.error("Error checking duplicate:", error);
    return NextResponse.json(
      { error: "Failed to check email" },
      { status: 500 }
    );
  }
}
