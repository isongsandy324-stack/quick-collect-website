import type { Metadata } from "next";
import { Navbar } from "@/components/layout/Navbar";
import { ChapterDeck } from "@/components/layout/ChapterDeck";
import { HeroSection } from "@/components/home/HeroSection";
import { ProductBentoSection } from "@/components/home/ProductBentoSection";
import { HowItWorksSection } from "@/components/home/HowItWorksSection";
import { ReferralProgramSection } from "@/components/home/ReferralProgramSection";
import { CustomerStoriesSection } from "@/components/home/CustomerStoriesSection";
import { SecurityProtectionSection } from "@/components/home/SecurityProtectionSection";
import { FaqSection } from "@/components/home/FaqSection";
import { FinalCtaFooter } from "@/components/layout/FinalCtaFooter";
import enMessages from "../../locales/en.json";

const FAQ_KEYS = [
  ["q1", "a1"],
  ["q2", "a2"],
  ["q3", "a3"],
  ["q4", "a4"],
  ["q6", "a6"],
  ["q8", "a8"],
  ["q9", "a9"],
  ["q10", "a10"],
  ["q11", "a11"],
  ["q12", "a12"],
  ["q13", "a13"],
  ["q14", "a14"],
  ["q15", "a15"],
  ["q16", "a16"],
  ["q17", "a17"],
  ["q18", "a18"],
  ["q19", "a19"],
  ["q20", "a20"],
  ["q23", "a23"],
  ["q24", "a24"],
] as const;

const FAQ_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQ_KEYS.map(([qk, ak]) => ({
    "@type": "Question",
    name: enMessages.home.faq[qk],
    acceptedAnswer: {
      "@type": "Answer",
      text: enMessages.home.faq[ak],
    },
  })),
};

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
};

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(FAQ_JSON_LD) }}
      />
      <Navbar />
      <main className="relative">
        <ChapterDeck>
          <HeroSection />
          <ProductBentoSection />
          <HowItWorksSection />
          <ReferralProgramSection />
          <CustomerStoriesSection />
          <SecurityProtectionSection />
          <FaqSection />
          <FinalCtaFooter />
        </ChapterDeck>
      </main>
    </>
  );
}
