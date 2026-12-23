import type { Metadata } from "next";
import { Navbar } from "@/components/layout/Navbar";
import { FinalCtaFooter } from "@/components/layout/FinalCtaFooter";
import { LegalDocumentLayout } from "@/components/resources/LegalDocumentLayout";
import { loadLegalDocument } from "@/lib/legal";
import { BreadcrumbJsonLd } from "@/components/seo/BreadcrumbJsonLd";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "AML & KYC Policy",
  description:
    "Read Quick Collect's Anti-Money Laundering (AML) and Know Your Customer (KYC) Policy. Quick Collect is a FINTRAC-registered Money Services Business (Reg. No. M20573040).",
  path: "/aml-kyc-policy",
});

export default function AmlKycPolicyPage() {
  const doc = loadLegalDocument("aml-kyc-policy");

  return (
    <>
      <BreadcrumbJsonLd
        items={[{ name: "AML & KYC Policy", path: "/aml-kyc-policy" }]}
      />
      <Navbar />
      <main className="relative">
        <LegalDocumentLayout doc={doc} />
        <FinalCtaFooter zIndex={20} />
      </main>
    </>
  );
}
