import { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import HardshipPageClient from "./HardshipPageClient";

export const metadata: Metadata = {
  title: "Hardship Application | New World Alliances",
  description:
    "Apply for hardship assistance to become a Peace Ambassador.",
};

export const dynamic = "force-dynamic";

async function getPayItForwardPool() {
  const available = await prisma.payItForwardCredit.count({
    where: { status: "AVAILABLE" },
  });

  const reserved = await prisma.payItForwardCredit.count({
    where: { status: "RESERVED" },
  });

  return {
    available,
    reserved,
    total: available + reserved,
  };
}

export default async function HardshipPage() {
  const pool = await getPayItForwardPool();
  return <HardshipPageClient pool={pool} />;
}
