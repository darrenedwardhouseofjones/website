import Header from "@/components/home/Header";
import Footer from "@/components/home/Footer";
import HeroSection from "@/components/home/HeroSection";
import AboutSection from "@/components/home/AboutSection";
import StatsSection from "@/components/home/StatsSection";
import ProjectsSection from "@/components/home/ProjectsSection";
import CTASection from "@/components/home/CTASection";

export default function Home() {
  return (
    <main>
      {/* Hero Section */}
      <HeroSection />

      {/* About Section - Slide from Left */}
      <AboutSection />

      {/* Stats Section */}
      <StatsSection />

      {/* Projects Section */}
      <ProjectsSection />

      {/* CTA Section */}
      <CTASection />

      {/* Footer */}
      <Footer />
    </main>
  );
}