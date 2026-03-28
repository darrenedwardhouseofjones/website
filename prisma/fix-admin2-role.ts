import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

async function main() {
  const u = await prisma.users.findUnique({ where: { email: "admin2@nwa.org" } });
  const role = await prisma.roles.findFirst({ where: { slug: "super-admin" } });
  if (u && role) {
    await prisma.user_roles.create({
      data: { id: crypto.randomUUID(), userId: u.id, roleId: role.id },
    });
    console.log("Assigned super-admin role to admin2@nwa.org");
  } else {
    console.log("User or role not found", !!u, !!role);
  }
  await prisma.$disconnect();
}
main();
