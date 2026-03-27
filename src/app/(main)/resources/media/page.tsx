import type { Metadata } from "next";
import { ResourceSection } from "@/generated/prisma/enums";
import { SectionPage } from "@/components/resources/SectionPage";

export const metadata: Metadata = {
  title: "Media | Resources | New World Alliances",
  description: "Videos, audio, podcasts, and images.",
};

export const dynamic = "force-dynamic";

export default function MediaPage() {
  return (
    <SectionPage
      section={ResourceSection.MEDIA}
      sectionConfig={{
        label: "Media",
        slug: "media",
        description: "Videos, audio recordings, podcasts, and images for sovereignty and diplomacy.",
        color: "#DC2626",
      }}
    />
  );
}
