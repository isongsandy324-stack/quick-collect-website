import type { Metadata } from "next";
import { Navbar } from "@/components/layout/Navbar";
import { ChapterDeck } from "@/components/layout/ChapterDeck";
import { AboutHeroSection } from "@/components/about/AboutHeroSection";
import { AboutStoryVisionSection } from "@/components/about/AboutStoryVisionSection";
import { AboutCoreValuesSection } from "@/components/about/AboutCoreValuesSection";
import { AboutImpactSection } from "@/components/about/AboutImpactSection";
import { FinalCtaFooter } from "@/components/layout/FinalCtaFooter";
import { BreadcrumbJsonLd } from "@/components/seo/BreadcrumbJsonLd";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "About Quick Collect",
  description:
    "We are making it faster, fairer, and simpler for people everywhere to send money home and get paid across borders.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <>
      <BreadcrumbJsonLd
        items={[{ name: "About Quick Collect", path: "/about" }]}
      />
      <Navbar />
      <main className="relative">
        <ChapterDeck>
          <AboutHeroSection />
          <AboutStoryVisionSection />
          <AboutCoreValuesSection />
          <AboutImpactSection />
          <FinalCtaFooter zIndex={50} />
        </ChapterDeck>
      </main>
    </>
  );
}
