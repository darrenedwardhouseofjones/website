import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";
import { validateBody, validationError } from "@/lib/validations";
import { cuidSchema, hardshipReviewSchema } from "@/lib/validations/schemas";

// Helper to validate ID parameter
function validateId(id: string): { success: true; data: string } | { success: false; error: NextResponse } {
  const result = cuidSchema.safeParse(id);
  if (!result.success) {
    return {
      success: false,
      error: validationError("Invalid application ID format"),
    };
  }
  return { success: true, data: result.data };
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Check if user has admin role
    const userRoles = await prisma.user_roles.findMany({
      where: { userId: session.user.id },
      include: { roles: true },
    });

    const isAdmin = userRoles.some(
      (ur) => ur.roles.slug === "admin" || ur.roles.slug === "super_admin"
    );

    if (!isAdmin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await params;
    const idValidation = validateId(id);
    if (!idValidation.success) {
      return idValidation.error;
    }

    // Validate request body with Zod
    const bodyValidation = await validateBody(request, hardshipReviewSchema);

    if ('error' in bodyValidation) {
      return bodyValidation.error;
    }

    const { reviewNotes } = bodyValidation.data;

    // Get the application
    const application = await prisma.hardship_applications.findUnique({
      where: { id: idValidation.data },
    });

    if (!application) {
      return NextResponse.json({ error: "Application not found" }, { status: 404 });
    }

    if (application.status !== "PENDING" && application.status !== "UNDER_REVIEW") {
      return NextResponse.json(
        { error: "Application is not in a reviewable state" },
        { status: 400 }
      );
    }

    // Update the application
    const updated = await prisma.hardship_applications.update({
      where: { id: idValidation.data },
      data: {
        status: "DECLINED",
        reviewedBy: session.user.id,
        reviewedAt: new Date(),
        reviewNotes,
      },
    });

    return NextResponse.json({
      success: true,
      application: {
        id: updated.id,
        status: updated.status,
      },
    });
  } catch (error) {
    console.error("Failed to decline application:", error);
    return NextResponse.json(
      { error: "Failed to decline application" },
      { status: 500 }
    );
  }
}
