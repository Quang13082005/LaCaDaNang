#!/usr/bin/env node
/**
 * La Cà Đà Nẵng — Automated IndexNow Submitter (Bing, Yandex, Seznam, Naver)
 *
 * Usage:
 *   node scripts/seo-ops/indexnow-submit.mjs --dry-run
 *   node scripts/seo-ops/indexnow-submit.mjs
 *   node scripts/seo-ops/indexnow-submit.mjs --limit=500
 */

const DEFAULT_ORIGIN = "https://lacadanang.quangdev.id.vn";
const INDEXNOW_KEY = process.env.INDEXNOW_KEY || "8f3c2d9e4a1b7056c8e2f4a91d3b6e07";
const INDEXNOW_ENDPOINT = "https://api.indexnow.org/indexnow";

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const originArg = args.find((a) => a.startsWith("--origin="))?.split("=")[1];
const limitArg = Number(args.find((a) => a.startsWith("--limit="))?.split("=")[1] || 10000);
const origin = (originArg || process.env.SITE_URL || DEFAULT_ORIGIN).replace(/\/+$/, "");

async function main() {
  const keyLocation = `${origin}/${INDEXNOW_KEY}.txt`;
  const host = new URL(origin).host;

  // 1. Verify key file is publicly accessible before notifying search engines
  const keyCheck = await fetch(keyLocation);
  const keyBody = keyCheck.ok ? (await keyCheck.text()).trim() : "";
  if (!keyCheck.ok || keyBody !== INDEXNOW_KEY) {
    console.error(
      `IndexNow verification file check failed at ${keyLocation} (HTTP ${keyCheck.status}). Deploy the updated public/${INDEXNOW_KEY}.txt before submitting.`
    );
    if (!dryRun) process.exitCode = 1;
  }

  // 2. Collect URLs from live sitemap.xml, falling back to core hub URLs
  let urls = [
    `${origin}/`,
    `${origin}/browse/eat`,
    `${origin}/browse/cafe`,
    `${origin}/browse/go`,
    `${origin}/browse/stay`,
    `${origin}/llms.txt`,
  ];

  try {
    const sitemapRes = await fetch(`${origin}/sitemap.xml`);
    if (sitemapRes.ok) {
      const xml = await sitemapRes.text();
      const parsed = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)]
        .map((m) => m[1].trim())
        .filter((u) => u.startsWith(origin));
      if (parsed.length > 0) {
        urls = Array.from(new Set([...parsed, `${origin}/llms.txt`]));
      }
    }
  } catch {
    // Keep core URLs fallback
  }

  const urlList = urls.slice(0, Math.min(Math.max(1, limitArg), 10000));
  const payload = { host, key: INDEXNOW_KEY, keyLocation, urlList };

  if (dryRun) {
    console.log(JSON.stringify({ dryRun: true, endpoint: INDEXNOW_ENDPOINT, host, keyLocation, count: urlList.length, sampleUrls: urlList.slice(0, 10) }, null, 2));
    return;
  }

  const res = await fetch(INDEXNOW_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify(payload),
  });

  const body = await res.text();
  console.log(JSON.stringify({ status: res.status, ok: res.ok, submittedCount: urlList.length, response: body }, null, 2));
  if (!res.ok) process.exitCode = 1;
}

main().catch((err) => {
  console.error("IndexNow submission error:", err);
  process.exitCode = 1;
});
