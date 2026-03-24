import type { Metadata } from "next";
import AboutContent from "./AboutContent";

export const metadata: Metadata = {
  title: "About Us - New World Alliances",
  description: "Learn about our mission to ensure emerging global structures remain accountable to the people they serve, while protecting the inherent sovereignty of nations and individuals.",
};

export default function AboutPage() {
  return <AboutContent />;
}
