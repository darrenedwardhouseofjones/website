import type { Metadata } from "next";
import { ResourceSection } from "@/generated/prisma/enums";
import { SectionPage } from "@/components/resources/SectionPage";

export const metadata: Metadata = {
  title: "Help & Support | Resources | New World Alliances",
  description: "Guides, toolkits, FAQs, and support resources.",
};

export const dynamic = "force-dynamic";

export default function HelpSupportPage() {
  return (
    <SectionPage
      section={ResourceSection.HELP_SUPPORT}
      sectionConfig={{
        label: "Help & Support",
        slug: "help-support",
        description: "Guides, toolkits, FAQs, and support resources for members.",
        color: "#84CC16",
      }}
    />
  );
}
