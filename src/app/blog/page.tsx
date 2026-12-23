import type { Metadata } from "next";
import { Navbar } from "@/components/layout/Navbar";
import { FinalCtaFooter } from "@/components/layout/FinalCtaFooter";
import { JournalIndexClient } from "@/components/blog/JournalIndexClient";
import { getJournalData } from "@/lib/blog";
import { BreadcrumbJsonLd } from "@/components/seo/BreadcrumbJsonLd";

export const metadata: Metadata = {
  title: "Quick Collect Journal",
  description:
    "Corridor guides, live FX explainers, multi-currency tips, and cross-border stories from Quick Collect.",
  alternates: {
    canonical: "/blog",
  },
  openGraph: {
    title: "Quick Collect Journal",
    description:
      "Corridor guides, live FX explainers, multi-currency tips, and cross-border stories from Quick Collect.",
    url: "https://quickcollects.com/blog",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Quick Collect Journal | Quick Collect",
    description:
      "Corridor guides, live FX explainers, multi-currency tips, and cross-border stories from Quick Collect.",
  },
};

export default async function BlogIndexPage() {
  const { posts, categories } = await getJournalData();

  return (
    <>
      <BreadcrumbJsonLd
        items={[{ name: "Quick Collect Journal", path: "/blog" }]}
      />
      <Navbar />
      <main className="relative">
        <JournalIndexClient posts={posts} categories={categories} />
        <FinalCtaFooter zIndex={20} />
      </main>
    </>
  );
}
