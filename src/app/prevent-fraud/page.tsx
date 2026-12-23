import type { Metadata } from "next";
import { Navbar } from "@/components/layout/Navbar";
import { FinalCtaFooter } from "@/components/layout/FinalCtaFooter";
import { LegalDocumentLayout } from "@/components/resources/LegalDocumentLayout";
import { loadLegalDocument } from "@/lib/legal";
import { BreadcrumbJsonLd } from "@/components/seo/BreadcrumbJsonLd";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Security & Fraud Prevention",
  description:
    "Stay safe with Quick Collect's Security and Fraud Awareness Program. Learn to recognize red flags and protect yourself from romance, employment, investment, phishing, and impersonation scams.",
  path: "/prevent-fraud",
});

export default function PreventFraudPage() {
  const doc = loadLegalDocument("prevent-fraud");

  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "Security & Fraud Prevention", path: "/prevent-fraud" },
        ]}
      />
      <Navbar />
      <main className="relative">
        <LegalDocumentLayout
          doc={doc}
          eyebrow="RESOURCES · SECURITY & FRAUD PREVENTION"
        />
        <FinalCtaFooter zIndex={20} />
      </main>
    </>
  );
}
