export interface JournalCategory {
  slug: string;
  title: string;
  description: string;
  order: number;
}

export interface JournalAuthor {
  slug?: string;
  name: string;
  role?: string;
  location?: string;
  avatarUrl?: string | null;
  bio?: string;
}

export interface PortableTextSpan {
  _type: "span";
  _key: string;
  text: string;
  marks?: string[];
}

export interface PortableTextMarkDef {
  _key: string;
  _type: string;
  href?: string;
}

export interface PortableTextBlock {
  _type: string;
  _key: string;
  style?: string;
  listItem?: "bullet" | "number";
  level?: number;
  markDefs?: PortableTextMarkDef[];
  children?: PortableTextSpan[];
  // Custom blocks
  tone?: "takeaway" | "tip" | "security";
  title?: string;
  heading?: string;
  subtitle?: string;
  body?: string;
  buttonLabel?: string;
  alt?: string;
  caption?: string;
  asset?: unknown;
}

export interface JournalPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  publishedAt: string;
  readTimeMinutes: number;
  featured?: boolean;
  editorsPick?: boolean;
  pullQuote?: string | null;
  seoTitle?: string;
  seoDescription?: string;
  coverImage: string;
  coverAlt: string;
  category: JournalCategory;
  author: JournalAuthor;
  body?: PortableTextBlock[];
}

export type NavFeaturedGroupKey = "product" | "company" | "rewards" | "resources";

export interface NavFeaturedPost {
  slug: string;
  title: string;
  excerpt: string;
  coverImage: string;
  coverAlt: string;
  categoryTitle: string;
  readTimeMinutes: number;
}

export type NavFeaturedPostsMap = Partial<Record<NavFeaturedGroupKey, NavFeaturedPost>>;
