import type { Metadata } from "next";
import { Navbar } from "@/components/layout/Navbar";
import { FinalCtaFooter } from "@/components/layout/FinalCtaFooter";
import { LegalDocumentLayout } from "@/components/resources/LegalDocumentLayout";
import { loadLegalDocument } from "@/lib/legal";
import { BreadcrumbJsonLd } from "@/components/seo/BreadcrumbJsonLd";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Privacy Policy",
  description:
    "Learn how Quick Collect Inc. collects, uses, stores, and protects your personal and financial data across our website, mobile app, and cross-border money transfer services.",
  path: "/privacy-and-policy",
});

export default function PrivacyPolicyPage() {
  const doc = loadLegalDocument("privacy-and-policy");

  return (
    <>
      <BreadcrumbJsonLd
        items={[{ name: "Privacy Policy", path: "/privacy-and-policy" }]}
      />
      <Navbar />
      <main className="relative">
        <LegalDocumentLayout doc={doc} />
        <FinalCtaFooter zIndex={20} />
      </main>
    </>
  );
}
