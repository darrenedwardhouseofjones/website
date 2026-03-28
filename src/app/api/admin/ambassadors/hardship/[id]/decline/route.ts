import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";
import { validateBody, validationError } from "@/lib/validations";
import { cuidSchema, hardshipDeclineSchema } from "@/lib/validations/schemas";
import { sendEmail } from "@/lib/email/service";
import { generateHardshipStatusEmail } from "@/lib/email/service";

function validateId(id: string) {
  const result = cuidSchema.safeParse(id);
  if (!result.success) {
    return { success: false as const, error: validationError("Invalid application ID format") };
  }
  return { success: true as const, data: result.data };
}

// POST /api/admin/ambassadors/hardship/[id]/decline
// Any admin can decline at any stage before COMPLETED
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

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

    // Validate body with decline schema (requires reason)
    const bodyValidation = await validateBody(request, hardshipDeclineSchema);
    if ("error" in bodyValidation) {
      return bodyValidation.error;
    }

    const { declinedReason } = bodyValidation.data;

    const application = await prisma.hardship_applications.findUnique({
      where: { id: idValidation.data },
    });

    if (!application) {
      return NextResponse.json({ error: "Application not found" }, { status: 404 });
    }

    // Can decline at any stage before COMPLETED
    if (application.status === "COMPLETED" || application.status === "DECLINED") {
      return NextResponse.json(
        { error: "Application cannot be declined in its current state" },
        { status: 400 }
      );
    }

    // Update application
    const updated = await prisma.hardship_applications.update({
      where: { id: idValidation.data },
      data: {
        status: "DECLINED",
        declinedBy: session.user.id,
        declinedReason,
      },
    });

    // Send decline email to applicant
    const { subject, html } = generateHardshipStatusEmail({
      firstName: application.firstName,
      lastName: application.lastName,
      status: "declined",
      notes: declinedReason,
    });

    await sendEmail({
      to: application.email,
      subject,
      html,
    });

    // Log admin action
    await prisma.audit_logs.create({
      data: {
        id: crypto.randomUUID(),
        userId: session.user.id,
        action: "HARDSHIP_DECLINE",
        entity: "hardship_applications",
        entityId: application.id,
        details: {
          applicantEmail: application.email,
          declinedReason,
        },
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
