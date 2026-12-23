import { SEED_JOURNAL_CATEGORIES, SEED_JOURNAL_POSTS } from "@/data/journalPosts";
import type {
  JournalCategory,
  JournalPost,
  NavFeaturedPost,
  NavFeaturedPostsMap,
  PortableTextBlock,
} from "@/lib/blog-types";
import { getSanityClient } from "@/sanity/client";
import { isSanityConfigured } from "@/sanity/env";
import { urlForSanityImage } from "@/sanity/image";
import {
  ALL_CATEGORIES_QUERY,
  ALL_POST_SLUGS_QUERY,
  ALL_POSTS_QUERY,
  POST_BY_SLUG_QUERY,
} from "@/sanity/queries";

interface SanityRawCategory {
  title?: string;
  slug?: string;
  description?: string;
  order?: number;
}

interface SanityRawAuthor {
  name?: string;
  role?: string;
  location?: string;
  avatar?: unknown;
  bio?: string;
}

interface SanityRawPost {
  _id: string;
  title: string;
  slug: string;
  excerpt?: string;
  publishedAt?: string;
  readTimeMinutes?: number;
  featured?: boolean;
  editorsPick?: boolean;
  pullQuote?: string;
  seoTitle?: string;
  seoDescription?: string;
  mainImage?: { alt?: string; asset?: unknown };
  category?: SanityRawCategory | null;
  author?: SanityRawAuthor | null;
  body?: PortableTextBlock[];
}

const DEFAULT_FALLBACK_COVER = "/images/blog/blog-cover-fx-corridors.jpg";

function mapSanityPost(raw: SanityRawPost): JournalPost {
  const coverUrl =
    urlForSanityImage(raw.mainImage, 1400, 875) ?? DEFAULT_FALLBACK_COVER;
  const avatarUrl = raw.author?.avatar
    ? urlForSanityImage(raw.author.avatar, 160, 160)
    : null;

  return {
    id: raw._id,
    slug: raw.slug,
    title: raw.title,
    excerpt: raw.excerpt ?? "",
    publishedAt: raw.publishedAt ?? new Date().toISOString(),
    readTimeMinutes: raw.readTimeMinutes ?? 4,
    featured: Boolean(raw.featured),
    editorsPick: Boolean(raw.editorsPick),
    pullQuote: raw.pullQuote,
    seoTitle: raw.seoTitle,
    seoDescription: raw.seoDescription,
    coverImage: coverUrl,
    coverAlt: raw.mainImage?.alt ?? raw.title,
    category: {
      slug: raw.category?.slug ?? "transfers-fx",
      title: raw.category?.title ?? "Transfers & FX",
      description: raw.category?.description ?? "",
      order: raw.category?.order ?? 99,
    },
    author: {
      name: raw.author?.name ?? "Quick Collect Editorial",
      role: raw.author?.role ?? "Cross-Border Payments & Research",
      location: raw.author?.location ?? "Toronto & London",
      avatarUrl,
      bio: raw.author?.bio,
    },
    body: raw.body,
  };
}

/**
 * Fetches all Quick Collect Journal posts.
 * Uses live Sanity CMS whenever NEXT_PUBLIC_SANITY_PROJECT_ID is configured and has published posts;
 * otherwise seamlessly serves Quick Collect's migrated WordPress articles.
 */
export async function getJournalData(): Promise<{
  posts: JournalPost[];
  categories: JournalCategory[];
  source: "sanity" | "migrated";
}> {
  const client = getSanityClient();
  if (client && isSanityConfigured) {
    try {
      const [rawPosts, rawCats] = await Promise.all([
        client.fetch<SanityRawPost[]>(
          ALL_POSTS_QUERY,
          {},
          { next: { revalidate: 60, tags: ["sanity-blog"] } },
        ),
        client.fetch<SanityRawCategory[]>(
          ALL_CATEGORIES_QUERY,
          {},
          { next: { revalidate: 60, tags: ["sanity-blog"] } },
        ),
      ]);

      if (Array.isArray(rawPosts) && rawPosts.length > 0) {
        const posts = rawPosts.map(mapSanityPost);
        const categories: JournalCategory[] = (rawCats ?? [])
          .filter((c) => Boolean(c.slug && c.title))
          .map((c, idx) => ({
            slug: c.slug!,
            title: c.title!,
            description: c.description ?? "",
            order: c.order ?? idx + 1,
          }));
        return {
          posts,
          categories:
            categories.length > 0 ? categories : SEED_JOURNAL_CATEGORIES,
          source: "sanity",
        };
      }
    } catch (error) {
      console.warn("[Journal] Falling back to migrated articles:", error);
    }
  }

  return {
    posts: SEED_JOURNAL_POSTS,
    categories: SEED_JOURNAL_CATEGORIES,
    source: "migrated",
  };
}

export async function getJournalPostBySlug(
  slug: string,
): Promise<{ post: JournalPost | null; related: JournalPost[] }> {
  const client = getSanityClient();
  if (client && isSanityConfigured) {
    try {
      const raw = await client.fetch<SanityRawPost | null>(
        POST_BY_SLUG_QUERY,
        { slug },
        { next: { revalidate: 60, tags: ["sanity-blog"] } },
      );
      if (raw) {
        const post = mapSanityPost(raw);
        const { posts } = await getJournalData();
        const related = posts
          .filter((p) => p.slug !== post.slug)
          .sort((a, b) =>
            a.category.slug === post.category.slug &&
            b.category.slug !== post.category.slug
              ? -1
              : 0,
          )
          .slice(0, 3);
        return { post, related };
      }
    } catch (error) {
      console.warn("[Journal] Sanity single-post fallback:", error);
    }
  }

  const post = SEED_JOURNAL_POSTS.find((p) => p.slug === slug) ?? null;
  if (!post) return { post: null, related: [] };

  const sameCategory = SEED_JOURNAL_POSTS.filter(
    (p) => p.slug !== post.slug && p.category.slug === post.category.slug,
  );
  const others = SEED_JOURNAL_POSTS.filter(
    (p) => p.slug !== post.slug && p.category.slug !== post.category.slug,
  );

  return {
    post,
    related: [...sameCategory, ...others].slice(0, 3),
  };
}

export async function getAllJournalSlugs(): Promise<string[]> {
  const client = getSanityClient();
  if (client && isSanityConfigured) {
    try {
      const slugs = await client.fetch<string[]>(ALL_POST_SLUGS_QUERY);
      if (Array.isArray(slugs) && slugs.length > 0) {
        return Array.from(
          new Set([...slugs, ...SEED_JOURNAL_POSTS.map((p) => p.slug)]),
        );
      }
    } catch {
      // Fallback below
    }
  }
  return SEED_JOURNAL_POSTS.map((p) => p.slug);
}

function toNavFeaturedPost(post: JournalPost): NavFeaturedPost {
  return {
    slug: post.slug,
    title: post.title,
    excerpt: post.excerpt,
    coverImage: post.coverImage,
    coverAlt: post.coverAlt,
    categoryTitle: post.category.title,
    readTimeMinutes: post.readTimeMinutes,
  };
}

/**
 * Returns 4 lightweight, topic-matched featured Journal cards for the desktop
 * navbar dropdowns (Product, Company, Rewards, Resources). Strips article body
 * blocks so total serialized payload is ~1 KB.
 */
export async function getNavbarFeaturedPosts(): Promise<NavFeaturedPostsMap> {
  const { posts } = await getJournalData();
  if (posts.length === 0) return {};

  const primaryFeatured = posts.find((p) => p.featured) ?? posts[0];

  const productPost =
    posts.find((p) => p.slug === "is-quick-collect-app-legit") ??
    posts.find((p) => p.featured && p.category.slug === "transfers-fx") ??
    posts.find((p) => p.category.slug === "transfers-fx") ??
    primaryFeatured;

  const companyPost =
    posts.find((p) => p.editorsPick && p.slug !== productPost.slug) ??
    posts.find(
      (p) =>
        p.category.slug === "diaspora-travel" && p.slug !== productPost.slug,
    ) ??
    posts.find((p) => p.slug !== productPost.slug) ??
    primaryFeatured;

  const rewardsPost =
    posts.find((p) => p.slug === "referral-program") ??
    posts.find(
      (p) =>
        p.category.slug === "money-markets" &&
        p.slug !== productPost.slug &&
        p.slug !== companyPost.slug,
    ) ??
    posts.find((p) => p.category.slug === "money-markets") ??
    primaryFeatured;

  const resourcesPost =
    posts.find(
      (p) =>
        p.category.slug === "security-trust" && p.slug !== productPost.slug,
    ) ??
    posts.find(
      (p) =>
        p.slug !== productPost.slug &&
        p.slug !== companyPost.slug &&
        p.slug !== rewardsPost.slug,
    ) ??
    primaryFeatured;

  return {
    product: toNavFeaturedPost(productPost),
    company: toNavFeaturedPost(companyPost),
    rewards: toNavFeaturedPost(rewardsPost),
    resources: toNavFeaturedPost(resourcesPost),
  };
}

export function formatJournalDate(isoDate: string): string {
  try {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(new Date(isoDate));
  } catch {
    return isoDate.slice(0, 10);
  }
}

export function extractTocHeadings(
  blocks: PortableTextBlock[] = [],
): Array<{ id: string; text: string }> {
  const headings: Array<{ id: string; text: string }> = [];
  const seen = new Map<string, number>();

  for (const block of blocks) {
    if (block._type !== "block" || block.style !== "h2" || !block.children) {
      continue;
    }
    const text = block.children
      .map((c) => c.text)
      .join("")
      .trim();
    if (!text) continue;
    const base = text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    const id = count === 0 ? base : `${base}-${count + 1}`;
    headings.push({ id, text });
  }
  return headings;
}
