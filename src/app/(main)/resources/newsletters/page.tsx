import type { Metadata } from "next";
import { ResourceSection } from "@/generated/prisma/enums";
import { SectionPage } from "@/components/resources/SectionPage";

export const metadata: Metadata = {
  title: "Newsletters | Resources | New World Alliances",
  description: "Periodic updates and insights from New World Alliances.",
};

export const dynamic = "force-dynamic";

export default function NewslettersPage() {
  return (
    <SectionPage
      section={ResourceSection.NEWSLETTERS}
      sectionConfig={{
        label: "Newsletters",
        slug: "newsletters",
        description: "Periodic updates, insights, and news from New World Alliances.",
        color: "#F59E0B",
      }}
    />
  );
}
