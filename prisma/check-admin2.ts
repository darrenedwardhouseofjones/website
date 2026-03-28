import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

async function main() {
  const u = await prisma.users.findUnique({ where: { email: "admin2@nwa.org" }, include: { user_roles: { include: { roles: true } } } });
  if (u) {
    console.log("Email:", u.email);
    console.log("Status:", u.status);
    console.log("Roles:", u.user_roles.map(r => `${r.roles.name} (${r.roles.slug})`).join(", "));
    if (u.user_roles.length === 0) {
      const roles = await prisma.roles.findMany();
      console.log("Available roles:", roles.map(r => `${r.slug}`).join(", "));
    }
  }
  await prisma.$disconnect();
}
main();
