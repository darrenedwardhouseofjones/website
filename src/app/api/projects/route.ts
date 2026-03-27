import { prisma } from "@/lib/prisma";
import { unstable_cache } from "next/cache";
import { ProjectStatus } from "@/generated/prisma/client";
import { validateSearchParams } from "@/lib/validations";
import { projectsQuerySchema } from "@/lib/validations/schemas";

const PROJECTS_PER_PAGE = 12;

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);

    // Validate query params with Zod
    const queryValidation = validateSearchParams(searchParams, projectsQuerySchema);

    if ('error' in queryValidation) {
      return queryValidation.error;
    }

    const { page, limit, category, country, featured } = queryValidation.data;

    const skip = (page - 1) * limit;

    const where = {
      isActive: true,
      status: ProjectStatus.ACTIVE,
      ...(category && { category: category as any }),
      ...(country && { country: { contains: country, mode: "insensitive" as const } }),
      ...(featured === "true" && { featured: true }),
    };

    const [projects, total] = await Promise.all([
      prisma.projects.findMany({
        where,
        orderBy: [
          { featured: "desc" },
          { sortOrder: "asc" },
          { createdAt: "desc" },
        ],
        skip,
        take: limit,
      }),
      prisma.projects.count({ where }),
    ]);

    // Transform amounts from cents to dollars for display
    const transformedProjects = projects.map((project) => ({
      ...project,
      goalAmountDisplay: (project.goalAmount / 100).toFixed(0),
      raisedAmountDisplay: (project.raisedAmount / 100).toFixed(0),
    }));

    return Response.json({
      projects: transformedProjects,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Failed to fetch projects:", error);
    return Response.json({ error: "Failed to fetch projects" }, { status: 500 });
  }
}
