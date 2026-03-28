import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";

export async function GET() {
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
      (ur) => ur.roles.slug === "admin" || ur.roles.slug === "super-admin"
    );

    if (!isAdmin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const packages = await prisma.ambassador_packages.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      include: {
        _count: {
          select: { ambassador_registrations: true },
        },
      },
    });

    const formatted = packages.map((pkg) => ({
      id: pkg.id,
      name: pkg.name,
      slug: pkg.slug,
      description: pkg.description,
      price: Number(pkg.price),
      currency: pkg.currency,
      adults: pkg.adults,
      children: pkg.children,
      maxChildren: pkg.maxChildren,
      minAge: pkg.minAge,
      maxAge: pkg.maxAge,
      isActive: pkg.isActive,
      sortOrder: pkg.sortOrder,
      _count: pkg._count,
    }));

    return NextResponse.json({ packages: formatted });
  } catch (error) {
    console.error("Failed to fetch packages:", error);
    return NextResponse.json(
      { error: "Failed to fetch packages" },
      { status: 500 }
    );
  }
}
