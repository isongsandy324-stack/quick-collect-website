const RAW_MEDIA_BASE = process.env.NEXT_PUBLIC_MEDIA_BASE_URL ?? "";
const MEDIA_BASE_URL = RAW_MEDIA_BASE.replace(/\/+$/, "");

/**
 * Resolves a local `public/` media path (e.g. `/videos/stories/story-01.mp4`) against
 * `NEXT_PUBLIC_MEDIA_BASE_URL` when configured (e.g. a Cloudflare R2 custom domain such as
 * `https://media.quickcollects.com`), falling back cleanly to the local path during dev.
 */
export function mediaUrl(path: string): string {
  if (!path) return path;
  if (/^https?:\/\//i.test(path)) return path;
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return MEDIA_BASE_URL ? `${MEDIA_BASE_URL}${normalized}` : normalized;
}
