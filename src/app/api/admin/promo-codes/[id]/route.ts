import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";

// PATCH /api/admin/promo-codes/[id] - Toggle active status
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const userRoles = await prisma.user_roles.findMany({
      where: { userId: session.user.id },
      include: { roles: true },
    });
    const isAdmin = userRoles.some((ur) => ur.roles.slug === "admin" || ur.roles.slug === "super-admin");
    if (!isAdmin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const { id } = await params;
    const body = await request.json();
    const { isActive } = body;

    if (typeof isActive !== "boolean") {
      return NextResponse.json({ error: "isActive must be a boolean" }, { status: 400 });
    }

    const code = await prisma.promo_codes.update({
      where: { id },
      data: { isActive, updatedAt: new Date() },
    });

    return NextResponse.json({ code });
  } catch (error) {
    console.error("Failed to update promo code:", error);
    return NextResponse.json({ error: "Failed to update promo code" }, { status: 500 });
  }
}

// DELETE /api/admin/promo-codes/[id] - Delete a promo code (only if unused)
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const userRoles = await prisma.user_roles.findMany({
      where: { userId: session.user.id },
      include: { roles: true },
    });
    const isAdmin = userRoles.some((ur) => ur.roles.slug === "admin" || ur.roles.slug === "super-admin");
    if (!isAdmin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const { id } = await params;

    const code = await prisma.promo_codes.findUnique({
      where: { id },
      include: { redemptions: true },
    });

    if (!code) return NextResponse.json({ error: "Not found" }, { status: 404 });
    if (code.redemptions.length > 0) {
      return NextResponse.json({ error: "Cannot delete a code that has been redeemed" }, { status: 400 });
    }

    await prisma.promo_codes.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete promo code:", error);
    return NextResponse.json({ error: "Failed to delete promo code" }, { status: 500 });
  }
}
