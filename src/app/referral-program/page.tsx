import type { Metadata } from "next";
import { Navbar } from "@/components/layout/Navbar";
import { ChapterDeck } from "@/components/layout/ChapterDeck";
import { ReferralHeroSection } from "@/components/referral/ReferralHeroSection";
import { ReferralEstimatorSection } from "@/components/referral/ReferralEstimatorSection";
import { ReferralHowYouEarnSection } from "@/components/referral/ReferralHowYouEarnSection";
import { ReferralRulesSection } from "@/components/referral/ReferralRulesSection";
import { FinalCtaFooter } from "@/components/layout/FinalCtaFooter";
import { BreadcrumbJsonLd } from "@/components/seo/BreadcrumbJsonLd";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Referral Program",
  description:
    "Invite friends to Quick Collect and both earn instant rewards when they complete their first qualifying international transfer. Available across Canada, UK, US, Europe, and Nigeria.",
  path: "/referral-program",
});

export default function ReferralProgramPage() {
  return (
    <>
      <BreadcrumbJsonLd
        items={[{ name: "Referral Program", path: "/referral-program" }]}
      />
      <Navbar />
      <main className="relative">
        <ChapterDeck>
          <ReferralHeroSection />
          <ReferralEstimatorSection />
          <ReferralHowYouEarnSection />
          <ReferralRulesSection />
          <FinalCtaFooter zIndex={50} />
        </ChapterDeck>
      </main>
    </>
  );
}
