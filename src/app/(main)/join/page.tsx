import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import JoinPageClient from "./JoinPageClient";

export const metadata: Metadata = {
  title: "Become a Peace Ambassador | New World Alliances",
  description:
    "Join our global community of Peace Ambassadors working towards sovereignty, diplomacy, and global cooperation.",
};

export const dynamic = "force-dynamic";

async function getPackages() {
  const packages = await prisma.ambassador_packages.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
  });

  return packages;
}

async function getPayItForwardPool() {
  const available = await prisma.pay_it_forward_credits.count({
    where: { status: "AVAILABLE" },
  });

  const reserved = await prisma.pay_it_forward_credits.count({
    where: { status: "RESERVED" },
  });

  return {
    available,
    reserved,
    total: available + reserved,
  };
}

export default async function JoinPage() {
  const [packages, pool] = await Promise.all([getPackages(), getPayItForwardPool()]);

  return <JoinPageClient packages={packages} pool={pool} />;
}
