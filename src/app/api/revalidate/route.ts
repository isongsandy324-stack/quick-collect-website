import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";

/**
 * Sanity On-Demand Revalidation Webhook
 * Configure in Sanity Manage → API → Webhooks:
 *   URL: https://quickcollects.com/api/revalidate
 *   Header: x-sanity-secret: <SANITY_REVALIDATE_SECRET>
 *   Trigger on: Create, Update, Delete (post, category, author)
 */
export async function POST(request: Request) {
  const secret = process.env.SANITY_REVALIDATE_SECRET?.trim();
  const headerSecret = request.headers.get("x-sanity-secret")?.trim();
  const url = new URL(request.url);
  const querySecret = url.searchParams.get("secret")?.trim();

  if (secret && headerSecret !== secret && querySecret !== secret) {
    return NextResponse.json({ error: "Invalid secret" }, { status: 401 });
  }

  let slug: string | undefined;
  try {
    const body = (await request.json()) as {
      slug?: string | { current?: string };
    };
    slug =
      typeof body?.slug === "string"
        ? body.slug
        : body?.slug?.current ?? undefined;
  } catch {
    // Allow empty body triggers
  }

  revalidateTag("sanity-blog");
  revalidatePath("/", "layout");
  revalidatePath("/blog");
  if (slug) {
    revalidatePath(`/blog/${slug}`);
  } else {
    revalidatePath("/blog/[slug]", "page");
  }

  return NextResponse.json({
    revalidated: true,
    slug: slug ?? null,
    timestamp: new Date().toISOString(),
  });
}
