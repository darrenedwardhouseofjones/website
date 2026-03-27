import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { NextResponse, NextRequest } from "next/server";
import { validateBody } from "@/lib/validations";
import { resetPasswordRequestSchema, resetPasswordConfirmSchema } from "@/lib/validations/schemas";

// POST /api/auth/reset-password - Request password reset
export async function POST(request: NextRequest) {
  // Validate request body with Zod
  const validation = await validateBody(request, resetPasswordRequestSchema);

  if ('error' in validation) {
    return validation.error;
  }

  const { email } = validation.data;

  // Find user by email
  const user = await prisma.users.findUnique({
    where: { email },
  });

  if (!user) {
    // Don't reveal whether user exists or not (security best practice)
    return NextResponse.json(
      { message: "If your email exists in our system, a reset link has been sent to your email." },
      { status: 200 }
    );
  }

  // Generate reset token
  const token = bcrypt.hashSync(Date.now().toString() + Math.random().toString() + user.id, 10);
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

  // Save token to database
  await prisma.password_resets.create({
    data: {
      id: crypto.randomUUID(),
      userId: user.id,
      token,
      expires: expiresAt,
    },
  });

  // TODO: In production, you would use a transactional email service
  // For now, just return success message
  const resetLink = `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/reset-password?token=${token}`;
  console.log("Password reset link:", resetLink);

  return NextResponse.json(
    { message: "If your email exists in our system, a reset link has been sent to your email." },
    { status: 200 }
  );
}

// PUT /api/auth/reset-password - Confirm password reset with token
export async function PUT(request: NextRequest) {
  // Validate request body with Zod
  const validation = await validateBody(request, resetPasswordConfirmSchema);

  if ('error' in validation) {
    return validation.error;
  }

  const { token, password } = validation.data;

  // Find valid reset token
  const resetToken = await prisma.password_resets.findFirst({
    where: {
      token,
      expires: {
        gt: new Date(),
      },
    },
    include: {
      users: true,
    },
  });

  if (!resetToken) {
    return NextResponse.json(
      { error: "Invalid or expired reset token" },
      { status: 400 }
    );
  }

  // Hash new password
  const hashedPassword = await bcrypt.hash(password, 10);

  // Update user password and delete used token
  await prisma.$transaction([
    prisma.users.update({
      where: { id: resetToken.userId },
      data: { passwordHash: hashedPassword },
    }),
    prisma.password_resets.delete({
      where: { id: resetToken.id },
    }),
  ]);

  return NextResponse.json(
    { message: "Password reset successfully" },
    { status: 200 }
  );
}
