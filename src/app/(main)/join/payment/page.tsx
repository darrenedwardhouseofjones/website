import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { PaymentSettingsService } from "@/lib/services/payment-settings-service";
import PaymentPageClient from "./PaymentPageClient";

export const metadata: Metadata = {
  title: "Complete Your Registration | New World Alliances",
  description: "Complete your Peace Ambassador registration and payment.",
};

export const dynamic = "force-dynamic";

async function getPackage(slug: string) {
  const pkg = await prisma.ambassador_packages.findUnique({
    where: { slug, isActive: true },
  });
  return pkg;
}

async function getAllPackages() {
  const packages = await prisma.ambassador_packages.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
  });
  return packages;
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

export default async function PaymentPage({
  searchParams,
}: {
  searchParams: Promise<{ package?: string }>;
}) {
  const params = await searchParams;
  const packageSlug = params.package;

  if (!packageSlug) {
    redirect("/join");
  }

  const [pkg, allPackages, pool, settings] = await Promise.all([
    getPackage(packageSlug),
    getAllPackages(),
    getPayItForwardPool(),
    PaymentSettingsService.getSettings(),
  ]);

  if (!pkg) {
    notFound();
  }

  return (
    <PaymentPageClient
      pkg={pkg}
      allPackages={allPackages}
      pool={pool}
      stripePublicKey={settings.stripeEnabled ? settings.stripePublishableKey : null}
    />
  );
}
