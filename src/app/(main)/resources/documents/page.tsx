import type { Metadata } from "next";
import { ResourceSection } from "@/generated/prisma/enums";
import { SectionPage } from "@/components/resources/SectionPage";

export const metadata: Metadata = {
  title: "Documents | Resources | New World Alliances",
  description: "PDFs, legal documents, ordinances, and official files.",
};

export const dynamic = "force-dynamic";

export default function DocumentsPage() {
  return (
    <SectionPage
      section={ResourceSection.DOCUMENTS}
      sectionConfig={{
        label: "Documents",
        slug: "documents",
        description: "PDFs, legal documents, ordinances, charge sheets, and official files.",
        color: "#3B82F6",
      }}
    />
  );
}
