import { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import HardshipPageClient from "./HardshipPageClient";

export const metadata: Metadata = {
  title: "Hardship Application | New World Alliances",
  description:
    "Apply for hardship assistance to become a Peace Ambassador.",
};

export const dynamic = "force-dynamic";

interface AmbassadorPackage {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  currency: string;
  adults: number;
  children: number;
  maxChildren: number | null;
  minAge: number | null;
  maxAge: number | null;
  color: string | null;
  sortOrder: number;
}

async function getPayItForwardPool() {
  // Get available credits grouped by package
  const creditsByPackage = await prisma.pay_it_forward_credits.groupBy({
    by: ["packageId"],
    where: { status: "AVAILABLE" },
    _count: { id: true },
  });

  const totalAvailable = await prisma.pay_it_forward_credits.count({
    where: { status: "AVAILABLE" },
  });

  const totalReserved = await prisma.pay_it_forward_credits.count({
    where: { status: "RESERVED" },
  });

  return {
    available: totalAvailable,
    reserved: totalReserved,
    total: totalAvailable + totalReserved,
    byPackage: creditsByPackage.reduce((acc, item) => {
      acc[item.packageId] = item._count.id;
      return acc;
    }, {} as Record<string, number>),
  };
}

async function getPackages() {
  const packages = await prisma.ambassador_packages.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
  });
  return packages;
}

export default async function HardshipPage() {
  const [pool, packages] = await Promise.all([
    getPayItForwardPool(),
    getPackages(),
  ]);
  return <HardshipPageClient pool={pool} packages={packages} />;
}
