export const sanityProjectId =
  process.env.NEXT_PUBLIC_SANITY_PROJECT_ID?.trim() ?? "";

export const sanityDataset =
  process.env.NEXT_PUBLIC_SANITY_DATASET?.trim() || "production";

export const sanityApiVersion =
  process.env.NEXT_PUBLIC_SANITY_API_VERSION?.trim() || "2025-05-01";

/**
 * True only when a valid Sanity Project ID has been added to .env.local.
 * When false, Quick Collect Journal renders its built-in curated articles seamlessly
 * and /studio displays a quick 3-step connection guide.
 */
export const isSanityConfigured = Boolean(
  sanityProjectId && /^[a-z0-9-]+$/i.test(sanityProjectId),
);
