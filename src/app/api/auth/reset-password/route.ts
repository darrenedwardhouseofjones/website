import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { NextResponse, NextRequest } from "next/server";

export async function POST(request: NextRequest) {
  const { email } = await request.json();

  if (!email) {
    return NextResponse.json({ message: "Email is required" }, { status: 400 });
  }

  // Find user by email
  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user) {
    return NextResponse.json({ message: "If your email exists in our system, a check your inbox" }, { status: 404 });
  }

  // Generate reset token
  const token = bcrypt.hashSync(Date.now().toString() + Math.random().toString() + user.id, 10);
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

  // Save token to database
  await prisma.passwordReset.create({
    data: {
      userId: user.id,
      token,
      expires: expiresAt,
    },
  });

  // TODO: In production, you would to use a transactional email service
  // For now, just return success message
  const resetLink = `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/reset-password?token=${token}`;

  return NextResponse.json({ message: "If your email exists in our system, a reset link has been sent to your email." }, { status: 200 });
}
