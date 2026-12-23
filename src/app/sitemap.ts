import type { MetadataRoute } from "next";
import { getJournalData } from "@/lib/blog";

const BASE_URL = "https://quickcollects.com";
const DEFAULT_STATIC_DATE = new Date("2026-05-02");

function parseValidDate(value: string | undefined, fallback: Date): Date {
  if (!value) return fallback;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? fallback : parsed;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { posts } = await getJournalData();

  const latestPostDate = posts.reduce<Date>((latest, post) => {
    const dt = parseValidDate(post.publishedAt, DEFAULT_STATIC_DATE);
    return dt.getTime() > latest.getTime() ? dt : latest;
  }, DEFAULT_STATIC_DATE);

  const staticRoutes = [
    "",
    "/international-transfers",
    "/accounts",
    "/about",
    "/blog",
    "/help-center",
    "/referral-program",
    "/aml-kyc-policy",
    "/terms-and-condition",
    "/privacy-and-policy",
    "/referral-terms",
    "/referral-terms/cad",
    "/referral-terms/gbp",
    "/referral-terms/usd",
    "/referral-terms/eur",
    "/referral-terms/ngn",
    "/prevent-fraud",
  ];

  const staticEntries: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${BASE_URL}${route}`,
    lastModified:
      route === "" || route === "/blog" ? latestPostDate : DEFAULT_STATIC_DATE,
    changeFrequency: route === "" || route === "/blog" ? "weekly" : "monthly",
    priority: route === "" ? 1.0 : route === "/blog" ? 0.9 : 0.8,
  }));

  const postEntries: MetadataRoute.Sitemap = posts.map((post) => ({
    url: `${BASE_URL}/blog/${post.slug}`,
    lastModified: parseValidDate(post.publishedAt, DEFAULT_STATIC_DATE),
    changeFrequency: "monthly",
    priority: 0.75,
  }));

  return [...staticEntries, ...postEntries];
}
