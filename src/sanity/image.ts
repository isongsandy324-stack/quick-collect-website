import { createImageUrlBuilder } from "@sanity/image-url";
import {
  isSanityConfigured,
  sanityDataset,
  sanityProjectId,
} from "./env";

const builder = isSanityConfigured
  ? createImageUrlBuilder({
      projectId: sanityProjectId,
      dataset: sanityDataset,
    })
  : null;

export function urlForSanityImage(
  source: unknown,
  width = 1280,
  height?: number,
): string | null {
  if (!builder || !source) return null;
  try {
    let img = builder.image(source).width(width).auto("format").quality(88);
    if (height) {
      img = img.height(height).fit("crop");
    }
    return img.url();
  } catch {
    return null;
  }
}
