import "dotenv/config";
import { PrismaClient } from "./src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({ adapter });

async function main() {
  const hashedPassword = await bcrypt.hash("password", 10);
  
  const user = await prisma.users.upsert({
    where: { email: "test@example.com" },
    update: {
      passwordHash: hashedPassword,
      name: "Test Admin",
      slug: "test-admin",
      status: "ACTIVE",
      emailVerified: new Date(),
    },
    create: {
      email: "test@example.com",
      passwordHash: hashedPassword,
      name: "Test Admin",
      slug: "test-admin",
      status: "ACTIVE",
      emailVerified: new Date(),
    },
  });

  // Get admin role
  const adminRole = await prisma.roles.findUnique({
    where: { slug: "admin" },
  });

  if (adminRole) {
    await prisma.user_roles.upsert({
      where: {
        userId_roleId: {
          userId: user.id,
          roleId: adminRole.id,
        },
      },
      update: {},
      create: {
        userId: user.id,
        roleId: adminRole.id,
        assignedBy: "system",
      },
    });
    console.log("Assigned admin role to test user");
  }

  console.log("Created test admin user:");
  console.log("  Email: test@example.com");
  console.log("  Password: password");
}

main()
  .catch((e) => {
    console.error("Failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
