import type { Metadata } from "next";
import { Navbar } from "@/components/layout/Navbar";
import { ChapterDeck } from "@/components/layout/ChapterDeck";
import { InternationalTransfersHeroSection } from "@/components/international-transfers/InternationalTransfersHeroSection";
import { PeaceOfMindSection } from "@/components/international-transfers/PeaceOfMindSection";
import { InsideTheAppSection } from "@/components/international-transfers/InsideTheAppSection";
import { FaqSection } from "@/components/home/FaqSection";
import { FinalCtaFooter } from "@/components/layout/FinalCtaFooter";
import { BreadcrumbJsonLd } from "@/components/seo/BreadcrumbJsonLd";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "International Transfers",
  description:
    "Send money globally across 40+ currencies in minutes with transparent live exchange rates, zero hidden fees, and direct delivery to local banks and mobile wallets.",
  path: "/international-transfers",
});

export default function InternationalTransfersPage() {
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "International Transfers", path: "/international-transfers" },
        ]}
      />
      <Navbar />
      <main className="relative">
        <ChapterDeck>
          <InternationalTransfersHeroSection />
          <PeaceOfMindSection />
          <InsideTheAppSection />
          <FaqSection />
          <FinalCtaFooter />
        </ChapterDeck>
      </main>
    </>
  );
}
