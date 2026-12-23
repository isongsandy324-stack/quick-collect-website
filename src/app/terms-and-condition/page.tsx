import type { Metadata } from "next";
import { Navbar } from "@/components/layout/Navbar";
import { FinalCtaFooter } from "@/components/layout/FinalCtaFooter";
import { LegalDocumentLayout } from "@/components/resources/LegalDocumentLayout";
import { loadLegalDocument } from "@/lib/legal";
import { BreadcrumbJsonLd } from "@/components/seo/BreadcrumbJsonLd";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Terms and Conditions",
  description:
    "Review the Quick Collect Terms and Conditions governing access to our website, cross-border money transfer services, intellectual property, and user responsibilities.",
  path: "/terms-and-condition",
});

export default function TermsAndConditionsPage() {
  const doc = loadLegalDocument("terms-and-condition");

  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "Terms and Conditions", path: "/terms-and-condition" },
        ]}
      />
      <Navbar />
      <main className="relative">
        <LegalDocumentLayout doc={doc} />
        <FinalCtaFooter zIndex={20} />
      </main>
    </>
  );
}
