import { PRODUCTION_ORIGIN, siteOrigin } from "./site";

export const DEFAULT_INDEXNOW_KEY = "8f3c2d9e4a1b7056c8e2f4a91d3b6e07";
export const INDEXNOW_ENDPOINT = "https://api.indexnow.org/indexnow";

export function indexNowKey(value = process.env.INDEXNOW_KEY): string {
  const trimmed = value?.trim();
  if (trimmed && /^[a-zA-Z0-9-]{8,128}$/.test(trimmed)) return trimmed;
  return DEFAULT_INDEXNOW_KEY;
}

export function indexNowKeyLocation(origin = siteOrigin()): string {
  return `${origin}/${indexNowKey()}.txt`;
}

export function buildIndexNowPayload(urls: readonly string[], origin = siteOrigin()) {
  const host = new URL(origin || PRODUCTION_ORIGIN).host;
  const cleanUrls = Array.from(
    new Set(
      urls
        .map((u) => u.trim())
        .filter((u) => u.startsWith(origin))
    )
  ).slice(0, 10000);

  return {
    host,
    key: indexNowKey(),
    keyLocation: indexNowKeyLocation(origin),
    urlList: cleanUrls,
  };
}
