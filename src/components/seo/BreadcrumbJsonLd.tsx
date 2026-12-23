import { buildBreadcrumbJsonLd, type BreadcrumbItem } from "@/lib/seo";

export interface BreadcrumbJsonLdProps {
  items: BreadcrumbItem[];
}

export function BreadcrumbJsonLd({ items }: BreadcrumbJsonLdProps) {
  const jsonLd = buildBreadcrumbJsonLd([{ name: "Home", path: "/" }, ...items]);

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}
