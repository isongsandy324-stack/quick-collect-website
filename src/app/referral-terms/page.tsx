import type { Metadata } from "next";
import { Navbar } from "@/components/layout/Navbar";
import { FinalCtaFooter } from "@/components/layout/FinalCtaFooter";
import { ReferralTermsView } from "@/components/resources/ReferralTermsView";
import { BreadcrumbJsonLd } from "@/components/seo/BreadcrumbJsonLd";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Referral Terms",
  description:
    "Official Quick Collect Referral Program terms across Canada (CAD), United Kingdom (GBP), United States (USD), Europe (EUR), and Nigeria (NGN).",
  path: "/referral-terms",
});

export default function ReferralTermsPage() {
  return (
    <>
      <BreadcrumbJsonLd
        items={[{ name: "Referral Terms", path: "/referral-terms" }]}
      />
      <Navbar />
      <main className="relative">
        <ReferralTermsView />
        <FinalCtaFooter zIndex={20} />
      </main>
    </>
  );
}
