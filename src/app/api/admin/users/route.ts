import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";
import { validateSearchParams } from "@/lib/validations";
import { adminUsersQuerySchema } from "@/lib/validations/schemas";

export async function GET(request: NextRequest) {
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

    const { searchParams } = new URL(request.url);

    // Validate query params with Zod
    const queryValidation = validateSearchParams(searchParams, adminUsersQuerySchema);

    if ('error' in queryValidation) {
      return queryValidation.error;
    }

    const { page, limit, status, search } = queryValidation.data;

    // Build where clause
    const where: Record<string, unknown> = {};
    if (status) {
      where.status = status;
    }
    if (search) {
      where.OR = [
        { email: { contains: search, mode: "insensitive" } },
        { name: { contains: search, mode: "insensitive" } },
      ];
    }

    // Get users with pagination
    const [users, total, stats] = await Promise.all([
      prisma.users.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          email: true,
          name: true,
          slug: true,
          status: true,
          membershipType: true,
          emailVerified: true,
          lastLoginAt: true,
          createdAt: true,
          user_roles: {
            include: {
              roles: {
                select: {
                  id: true,
                  name: true,
                  slug: true,
                },
              },
            },
          },
        },
      }),
      prisma.users.count({ where }),
      // Get stats
      Promise.all([
        prisma.users.count(),
        prisma.users.count({ where: { status: "ACTIVE" } }),
        prisma.users.count({ where: { status: "PENDING" } }),
        prisma.users.count({
          where: {
            user_roles: {
              some: {
                roles: { slug: { in: ["admin", "super-admin"] } },
              },
            },
          },
        }),
      ]),
    ]);

    const [totalUsers, activeUsers, pendingUsers, adminUsers] = stats;

    return NextResponse.json({
      users,
      stats: {
        totalUsers,
        activeUsers,
        pendingUsers,
        adminUsers,
      },
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Failed to fetch users:", error);
    return NextResponse.json(
      { error: "Failed to fetch users" },
      { status: 500 }
    );
  }
}
