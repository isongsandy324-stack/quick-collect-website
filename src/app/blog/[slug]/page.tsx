import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";
import { FinalCtaFooter } from "@/components/layout/FinalCtaFooter";
import { JournalArticleView } from "@/components/blog/JournalArticleView";
import {
  extractTocHeadings,
  getAllJournalSlugs,
  getJournalPostBySlug,
} from "@/lib/blog";
import { BreadcrumbJsonLd } from "@/components/seo/BreadcrumbJsonLd";

interface BlogPostPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const slugs = await getAllJournalSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const { post } = await getJournalPostBySlug(slug);
  if (!post) {
    return { title: "Article Not Found | Quick Collect Journal" };
  }

  const title = post.seoTitle || post.title;
  const description = post.seoDescription || post.excerpt;

  return {
    title,
    description,
    alternates: {
      canonical: `/blog/${post.slug}`,
    },
    openGraph: {
      type: "article",
      title,
      description,
      url: `https://quickcollects.com/blog/${post.slug}`,
      publishedTime: post.publishedAt,
      authors: [post.author.name],
      images: [
        {
          url: post.coverImage,
          alt: post.coverAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [post.coverImage],
    },
  };
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const { post, related } = await getJournalPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const toc = extractTocHeadings(post.body ?? []);

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.excerpt,
    datePublished: post.publishedAt,
    author: {
      "@type": "Organization",
      name: post.author.name,
    },
    publisher: {
      "@type": "Organization",
      name: "Quick Collect",
      url: "https://quickcollects.com",
    },
    mainEntityOfPage: `https://quickcollects.com/blog/${post.slug}`,
  };

  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "Quick Collect Journal", path: "/blog" },
          { name: post.title, path: `/blog/${post.slug}` },
        ]}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <Navbar />
      <main className="relative">
        <JournalArticleView post={post} related={related} toc={toc} />
        <FinalCtaFooter zIndex={20} />
      </main>
    </>
  );
}
