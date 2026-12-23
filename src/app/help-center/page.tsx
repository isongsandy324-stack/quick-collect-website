import type { Metadata } from "next";
import { Navbar } from "@/components/layout/Navbar";
import { ChapterDeck } from "@/components/layout/ChapterDeck";
import { HelpCenterHeroSection } from "@/components/help-center/HelpCenterHeroSection";
import { HelpCenterHotlineSection } from "@/components/help-center/HelpCenterHotlineSection";
import { HelpCenterDirectorySection } from "@/components/help-center/HelpCenterDirectorySection";
import { FinalCtaFooter } from "@/components/layout/FinalCtaFooter";
import { BreadcrumbJsonLd } from "@/components/seo/BreadcrumbJsonLd";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Help Center",
  description:
    "Questions about a transfer, multi-currency account, or your profile? Reach Quick Collect's 24/7 global support team anytime by message, phone, or WhatsApp.",
  path: "/help-center",
});

export default function HelpCenterPage() {
  return (
    <>
      <BreadcrumbJsonLd items={[{ name: "Help Center", path: "/help-center" }]} />
      <Navbar />
      <main className="relative">
        <ChapterDeck>
          <HelpCenterHeroSection />
          <HelpCenterHotlineSection />
          <HelpCenterDirectorySection />
          <FinalCtaFooter zIndex={40} />
        </ChapterDeck>
      </main>
    </>
  );
}
