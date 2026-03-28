import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

async function main() {
  const users = await prisma.users.findMany({ include: { user_roles: { include: { roles: true } } } });
  for (const u of users) {
    console.log(u.email, u.user_roles.map(r => r.roles.slug).join(", "));
  }

  // Check if admin2 exists
  const admin2 = await prisma.users.findUnique({ where: { email: "admin2@nwa.org" } });
  if (!admin2) {
    console.log("\nCreating admin2@nwa.org...");
    const hash = await bcrypt.hash("Admin123!", 12);
    const adminRole = await prisma.roles.findFirst({ where: { slug: "super_admin" } });
    const user = await prisma.users.create({
      data: {
        id: crypto.randomUUID(),
        email: "admin2@nwa.org",
        passwordHash: hash,
        name: "Admin Two",
        slug: "admin-two",
        status: "ACTIVE",
        updatedAt: new Date(),
      },
    });
    if (adminRole) {
      await prisma.user_roles.create({
        data: {
          id: crypto.randomUUID(),
          userId: user.id,
          roleId: adminRole.id,
        },
      });
    }
    console.log("Created admin2@nwa.org (password: Admin123!)");
  } else {
    console.log("\nadmin2@nwa.org already exists");
  }

  await prisma.$disconnect();
}

main().catch(e => { console.error(e); process.exit(1); });
