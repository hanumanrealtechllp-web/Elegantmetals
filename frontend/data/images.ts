import { imageSet } from "@/data/products";

/**
 * Built-in photos are saved in the database as "asset:<key>", because the bundled file names
 * change with every build. Uploaded photos are saved as "/api/media/<id>".
 */
export const assetImages = {
  billets: imageSet.billets,
  blooms: imageSet.blooms,
  "round-bars": imageSet.roundBars,
  "bundled-bars": imageSet.bundledBars,
} as const;

export type AssetKey = keyof typeof assetImages;

// File-name stems of the bundled photos, for rows saved before "asset:" keys existed.
const stems: Record<string, AssetKey> = {
  "steel-billets-stockyard": "billets",
  "steel-blooms": "blooms",
  "steel-round-bars": "round-bars",
  "bundled-round-bars": "bundled-bars",
};

/** Turns a bundled photo URL (or anything naming one) into its "asset:<key>" form. */
export function assetReference(src: string): string | null {
  if (src.startsWith("asset:")) return src in assetLookup ? src : null;
  if (/^(https?:|data:)/.test(src) || src.startsWith("/api/media/")) return null;
  for (const [stem, key] of Object.entries(stems)) {
    if (src.includes(stem)) return `asset:${key}`;
  }
  return null;
}

const assetLookup: Record<string, string> = Object.fromEntries(
  Object.entries(assetImages).map(([key, image]) => [`asset:${key}`, image.src]),
);

/** The URL to put in <img src> for a stored image reference. */
export function resolveImage(src: string | null | undefined): string {
  if (!src) return "";
  const asset = assetReference(src);
  return asset ? (assetLookup[asset] ?? src) : src;
}

export const assetImageOptions = Object.entries(assetImages).map(([key, image]) => ({
  value: `asset:${key}`,
  label: image.label,
  src: image.src,
}));
