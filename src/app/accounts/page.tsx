import type { Metadata } from "next";
import { Navbar } from "@/components/layout/Navbar";
import { ChapterDeck } from "@/components/layout/ChapterDeck";
import { AccountsHeroSection } from "@/components/accounts/AccountsHeroSection";
import { GetPaidLocalSection } from "@/components/accounts/GetPaidLocalSection";
import { OpenGlobalAccountsSection } from "@/components/accounts/OpenGlobalAccountsSection";
import { VirtualCardsEsimSection } from "@/components/accounts/VirtualCardsEsimSection";
import { FaqSection } from "@/components/home/FaqSection";
import { FinalCtaFooter } from "@/components/layout/FinalCtaFooter";
import { BreadcrumbJsonLd } from "@/components/seo/BreadcrumbJsonLd";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Multi-Currency Accounts",
  description:
    "Open free multi-currency accounts in USD, GBP, EUR, CAD, NGN, GHS, ZAR, TZS, and KES to receive global payments from employers, clients, and platforms with zero monthly fees.",
  path: "/accounts",
});

export default function AccountsPage() {
  return (
    <>
      <BreadcrumbJsonLd
        items={[{ name: "Multi-Currency Accounts", path: "/accounts" }]}
      />
      <Navbar />
      <main className="relative">
        <ChapterDeck>
          <AccountsHeroSection />
          <GetPaidLocalSection />
          <OpenGlobalAccountsSection />
          <VirtualCardsEsimSection />
          <FaqSection />
          <FinalCtaFooter />
        </ChapterDeck>
      </main>
    </>
  );
}
