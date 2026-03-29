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
  searchParams: Promise<{ package?: string; hs_id?: string }>;
}) {
  const params = await searchParams;
  const packageSlug = params.package;
  const hsId = params.hs_id;

  // If hs_id provided, validate magic link and load package from hardship record
  let hardship = null;
  if (hsId) {
    const application = await prisma.hardship_applications.findUnique({
      where: { id: hsId },
      include: { ambassador_packages: true },
    });

    if (
      !application ||
      application.status !== "APPROVED" ||
      (application.magicLinkExpiresAt && application.magicLinkExpiresAt < new Date()) ||
      application.magicLinkUsed
    ) {
      redirect("/join");
    }

    hardship = {
      id: application.id,
      firstName: application.firstName,
      lastName: application.lastName,
      email: application.email,
      dateOfBirth: application.dateOfBirth.toISOString().split("T")[0],
      country: application.country,
      packageName: application.ambassador_packages?.name || "",
      promoCode: application.promoCode || undefined,
    };

    // Load package from hardship record instead of URL
    if (application.requestedPackageId) {
      const hardshipPkg = await prisma.ambassador_packages.findUnique({
        where: { id: application.requestedPackageId },
      });
      if (hardshipPkg) {
        const [allPackages, pool, settings] = await Promise.all([
          getAllPackages(),
          getPayItForwardPool(),
          PaymentSettingsService.getSettings(),
        ]);

        return (
          <PaymentPageClient
            pkg={hardshipPkg}
            allPackages={allPackages}
            pool={pool}
            stripePublicKey={settings.stripeEnabled ? settings.stripePublishableKey : null}
            hardship={hardship}
          />
        );
      }
    }
  }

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
