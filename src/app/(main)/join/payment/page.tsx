import { Metadata } from "next";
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
  const pkg = await prisma.ambassadorPackage.findUnique({
    where: { slug, isActive: true },
  });
  return pkg;
}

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

  const [pkg, pool, settings] = await Promise.all([
    getPackage(packageSlug),
    getPayItForwardPool(),
    PaymentSettingsService.getSettings(),
  ]);

  if (!pkg) {
    notFound();
  }

  return (
    <PaymentPageClient
      pkg={pkg}
      pool={pool}
      stripePublicKey={settings.stripeEnabled ? settings.stripePublishableKey : null}
    />
  );
}
