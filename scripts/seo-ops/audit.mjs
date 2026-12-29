#!/usr/bin/env node
/**
 * La Cà Đà Nẵng — Automated SEO, AEO, GEO & Runtime Monitor
 *
 * Usage:
 *   node scripts/seo-ops/audit.mjs
 *   node scripts/seo-ops/audit.mjs --origin=http://127.0.0.1:3000
 *   node scripts/seo-ops/audit.mjs --strict
 */
import fs from "node:fs";
import path from "node:path";

const DEFAULT_ORIGIN = "https://lacadanang.quangdev.id.vn";
const DEFAULT_INDEXNOW_KEY = process.env.INDEXNOW_KEY || "8f3c2d9e4a1b7056c8e2f4a91d3b6e07";
const args = process.argv.slice(2);
const originArg = args.find((a) => a.startsWith("--origin="))?.split("=")[1];
const canonicalArg = args.find((a) => a.startsWith("--canonical-origin="))?.split("=")[1];
const strictMode = args.includes("--strict");
const origin = (originArg || process.env.SITE_URL || DEFAULT_ORIGIN).replace(/\/+$/, "");
const isLoopback = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin);
const canonicalOrigin = (canonicalArg || process.env.CANONICAL_SITE_URL || (isLoopback ? DEFAULT_ORIGIN : origin)).replace(/\/+$/, "");
const reportDir = path.resolve(process.cwd(), ".seo-reports");

async function fetchTimed(url, timeoutMs = 15000) {
  const start = Date.now();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      redirect: "manual",
      headers: { "User-Agent": "LaCaDaNang-SEO-Monitor/1.0" },
    });
    const text = await res.text();
    return {
      ok: res.ok,
      status: res.status,
      ms: Date.now() - start,
      contentType: res.headers.get("content-type") || "",
      cacheControl: res.headers.get("cache-control") || "",
      text,
      error: null,
    };
  } catch (err) {
    return {
      ok: false,
      status: 0,
      ms: Date.now() - start,
      contentType: "",
      cacheControl: "",
      text: "",
      error: err instanceof Error ? err.message : String(err),
    };
  } finally {
    clearTimeout(timer);
  }
}

function extractTag(html, regex) {
  const m = html.match(regex);
  return m ? m[1].trim() : "";
}

function extractAllJsonLd(html) {
  const blocks = [];
  const re = /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let match;
  while ((match = re.exec(html)) !== null) {
    try {
      blocks.push(JSON.parse(match[1]));
    } catch {
      blocks.push({ __parseError: true });
    }
  }
  return blocks;
}

function collectJsonLdTypes(blocks) {
  const types = new Set();
  for (const b of blocks) {
    if (!b || typeof b !== "object") continue;
    if (b["@type"]) types.add(String(b["@type"]));
    if (Array.isArray(b["@graph"])) {
      for (const node of b["@graph"]) {
        if (node && node["@type"]) types.add(String(node["@type"]));
      }
    }
  }
  return [...types];
}

function checkPageSeo(name, url, res, expectations = {}) {
  const issues = [];
  if (!res.ok) {
    issues.push({ severity: "high", code: "HTTP_ERROR", detail: `${name} returned HTTP ${res.status}${res.error ? ` (${res.error})` : ""}` });
    return { name, url, status: res.status, ms: res.ms, issues, title: "", descLen: 0, jsonLdTypes: [] };
  }

  const html = res.text;
  const title = extractTag(html, /<title[^>]*>([\s\S]*?)<\/title>/i);
  const desc =
    extractTag(html, /<meta[^>]*name=["']description["'][^>]*content=["']([^"']*)["'][^>]*>/i) ||
    extractTag(html, /<meta[^>]*content=["']([^"']*)["'][^>]*name=["']description["'][^>]*>/i);
  const canonical =
    extractTag(html, /<link[^>]*rel=["']canonical["'][^>]*href=["']([^"']*)["'][^>]*>/i) ||
    extractTag(html, /<link[^>]*href=["']([^"']*)["'][^>]*rel=["']canonical["'][^>]*>/i);
  const h1Count = (html.match(/<h1\b/gi) || []).length;
  const hasOg = /property=["']og:title["']/i.test(html) && /property=["']og:description["']/i.test(html);
  const jsonLdBlocks = extractAllJsonLd(html);
  const jsonLdTypes = collectJsonLdTypes(jsonLdBlocks);

  if (!title) issues.push({ severity: "high", code: "MISSING_TITLE", detail: `${name}: missing <title>` });
  if (!desc) {
    issues.push({ severity: "high", code: "MISSING_DESCRIPTION", detail: `${name}: missing meta description` });
  } else if (desc.length < 120) {
    issues.push({ severity: "moderate", code: "SHORT_DESCRIPTION", detail: `${name}: meta description too short (${desc.length} chars, target 120-165)` });
  } else if (desc.length > 170) {
    issues.push({ severity: "low", code: "LONG_DESCRIPTION", detail: `${name}: meta description slightly long (${desc.length} chars)` });
  }

  if (!canonical) {
    issues.push({ severity: "high", code: "MISSING_CANONICAL", detail: `${name}: missing canonical link` });
  } else if (expectations.canonicalPrefix && !canonical.startsWith(expectations.canonicalPrefix)) {
    issues.push({ severity: "high", code: "WRONG_CANONICAL_ORIGIN", detail: `${name}: canonical ${canonical} does not start with ${expectations.canonicalPrefix}` });
  }

  if (h1Count !== 1) {
    issues.push({ severity: "moderate", code: "H1_COUNT", detail: `${name}: expected 1 <h1>, found ${h1Count}` });
  }
  if (!hasOg) {
    issues.push({ severity: "low", code: "MISSING_OG", detail: `${name}: missing OpenGraph title/description` });
  }
  if (jsonLdBlocks.some((b) => b.__parseError)) {
    issues.push({ severity: "high", code: "INVALID_JSONLD", detail: `${name}: malformed JSON-LD script` });
  }
  for (const reqType of expectations.requiredSchemas || []) {
    if (!jsonLdTypes.includes(reqType)) {
      issues.push({ severity: "moderate", code: "MISSING_SCHEMA", detail: `${name}: missing JSON-LD @type ${reqType}` });
    }
  }

  return {
    name,
    url,
    status: res.status,
    ms: res.ms,
    cacheControl: res.cacheControl,
    title,
    descLen: desc.length,
    canonical,
    h1Count,
    jsonLdTypes,
    issues,
  };
}

async function runAudit() {
  const checkedAt = new Date().toISOString();
  const findings = [];

  // 1. Core static & protocol endpoints
  const [homeRes, robotsRes, sitemapRes, llmsRes, llmsFullRes, indexNowRes] = await Promise.all([
    fetchTimed(`${origin}/`),
    fetchTimed(`${origin}/robots.txt`),
    fetchTimed(`${origin}/sitemap.xml`),
    fetchTimed(`${origin}/llms.txt`),
    fetchTimed(`${origin}/llms-full.txt`),
    fetchTimed(`${origin}/${DEFAULT_INDEXNOW_KEY}.txt`),
  ]);

  const pages = [];
  pages.push(
    checkPageSeo("Home", `${origin}/`, homeRes, {
      canonicalPrefix: canonicalOrigin,
      requiredSchemas: ["WebSite", "Organization", "TouristDestination", "FAQPage"],
    })
  );

  // Check robots.txt
  const robotsIssues = [];
  if (!robotsRes.ok) {
    robotsIssues.push({ severity: "high", code: "ROBOTS_ERROR", detail: `robots.txt returned HTTP ${robotsRes.status}` });
  } else {
    if (!robotsRes.text.includes("Sitemap:")) {
      robotsIssues.push({ severity: "high", code: "ROBOTS_NO_SITEMAP", detail: "robots.txt missing Sitemap directive" });
    }
    for (const bot of ["GPTBot", "OAI-SearchBot", "PerplexityBot", "ClaudeBot", "Bingbot", "Googlebot"]) {
      const blockedRe = new RegExp(`User-agent:\\s*${bot}[\\s\\S]*?Disallow:\\s*/\\s*$`, "im");
      if (blockedRe.test(robotsRes.text)) {
        robotsIssues.push({ severity: "high", code: "BOT_BLOCKED", detail: `${bot} appears disallowed in robots.txt` });
      }
    }
  }

  // Check sitemap.xml
  const sitemapIssues = [];
  let sitemapUrls = [];
  if (!sitemapRes.ok) {
    sitemapIssues.push({ severity: "high", code: "SITEMAP_ERROR", detail: `sitemap.xml returned HTTP ${sitemapRes.status}` });
  } else {
    sitemapUrls = [...sitemapRes.text.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
    if (sitemapUrls.length === 0) {
      sitemapIssues.push({ severity: "high", code: "SITEMAP_EMPTY", detail: "sitemap.xml has 0 <loc> entries" });
    }
    if (sitemapUrls.some((u) => !u.startsWith(canonicalOrigin))) {
      sitemapIssues.push({ severity: "high", code: "SITEMAP_ORIGIN_MISMATCH", detail: "sitemap.xml contains URLs outside canonical origin" });
    }
    if (new Set(sitemapUrls).size !== sitemapUrls.length) {
      sitemapIssues.push({ severity: "moderate", code: "SITEMAP_DUPLICATES", detail: "sitemap.xml contains duplicate <loc> entries" });
    }
  }

  // Check GEO llms.txt & IndexNow key
  const geoIssues = [];
  if (!llmsRes.ok) geoIssues.push({ severity: "high", code: "LLMS_TXT_MISSING", detail: `/llms.txt returned HTTP ${llmsRes.status}` });
  if (!llmsFullRes.ok) geoIssues.push({ severity: "moderate", code: "LLMS_FULL_MISSING", detail: `/llms-full.txt returned HTTP ${llmsFullRes.status}` });
  const indexNowOk = indexNowRes.ok && indexNowRes.text.trim() === DEFAULT_INDEXNOW_KEY;
  if (!indexNowOk) {
    findings.push({ severity: "high", code: "INDEXNOW_KEY_MISSING", detail: `IndexNow verification file /${DEFAULT_INDEXNOW_KEY}.txt not verified (HTTP ${indexNowRes.status})` });
  }

  // 2. Check Browse hubs & Sample Place page & APIs
  const matchedPlace = sitemapUrls.find((u) => /\/places\/\d+$/.test(u));
  const samplePlaceUrl = matchedPlace ? matchedPlace.replace(canonicalOrigin, origin) : `${origin}/places/1501`;
  const [eatRes, cafeRes, goRes, stayRes, placeRes, apiDiscRes, apiNowRes, apiRentalsRes] = await Promise.all([
    fetchTimed(`${origin}/browse/eat`),
    fetchTimed(`${origin}/browse/cafe`),
    fetchTimed(`${origin}/browse/go`),
    fetchTimed(`${origin}/browse/stay`),
    fetchTimed(samplePlaceUrl),
    fetchTimed(`${origin}/api/discovery?intent=EAT&preference=an_ngon&locale=vi`),
    fetchTimed(`${origin}/api/now?locale=vi`),
    fetchTimed(`${origin}/api/rentals?locale=vi`),
  ]);

  for (const [label, url, res] of [
    ["Browse Eat", `${origin}/browse/eat`, eatRes],
    ["Browse Cafe", `${origin}/browse/cafe`, cafeRes],
    ["Browse Go", `${origin}/browse/go`, goRes],
    ["Browse Stay", `${origin}/browse/stay`, stayRes],
  ]) {
    pages.push(
      checkPageSeo(label, url, res, {
        canonicalPrefix: canonicalOrigin,
        requiredSchemas: ["ItemList", "BreadcrumbList"],
      })
    );
  }

  pages.push(
    checkPageSeo("Sample Place", samplePlaceUrl, placeRes, {
      canonicalPrefix: canonicalOrigin,
      requiredSchemas: ["Place", "BreadcrumbList"],
    })
  );

  const apiHealth = [
    { name: "/api/discovery", status: apiDiscRes.status, ok: apiDiscRes.ok, ms: apiDiscRes.ms },
    { name: "/api/now", status: apiNowRes.status, ok: apiNowRes.ok, ms: apiNowRes.ms },
    { name: "/api/rentals", status: apiRentalsRes.status, ok: apiRentalsRes.ok, ms: apiRentalsRes.ms },
  ];
  for (const api of apiHealth) {
    if (!api.ok) {
      findings.push({
        severity: "high",
        code: "API_UNHEALTHY",
        detail: `${api.name} returned HTTP ${api.status} (check database connection / quota)`,
      });
    }
  }

  const allIssues = [
    ...findings,
    ...robotsIssues,
    ...sitemapIssues,
    ...geoIssues,
    ...pages.flatMap((p) => p.issues),
  ];

  const penalty = (list) =>
    list.reduce((acc, item) => acc + (item.severity === "high" ? 20 : item.severity === "moderate" ? 8 : 3), 0);

  const uptimeScore = Math.max(
    0,
    100 -
      (homeRes.ok ? 0 : 25) -
      (sitemapRes.ok ? 0 : 25) -
      apiHealth.filter((a) => !a.ok).length * 15 -
      pages.slice(1).filter((p) => p.status >= 500 || p.status === 0).length * 10
  );
  const seoScore = Math.max(0, 100 - penalty([...robotsIssues, ...sitemapIssues, ...pages.flatMap((p) => p.issues.filter((i) => !i.code.includes("SCHEMA")))]));
  const aeoScore = Math.max(0, 100 - penalty(pages.flatMap((p) => p.issues.filter((i) => i.code.includes("SCHEMA") || i.code === "INVALID_JSONLD"))));
  const geoScore = Math.max(0, 100 - penalty([...geoIssues, ...robotsIssues.filter((i) => i.code === "BOT_BLOCKED")]));
  const overallScore = Math.round((uptimeScore + seoScore + aeoScore + geoScore) / 4);

  const report = {
    checkedAt,
    origin,
    scores: { overallScore, uptimeScore, seoScore, aeoScore, geoScore },
    sitemapCount: sitemapUrls.length,
    indexNowVerified: indexNowOk,
    llmsTxt: { status: llmsRes.status, ok: llmsRes.ok },
    llmsFullTxt: { status: llmsFullRes.status, ok: llmsFullRes.ok },
    apiHealth,
    pages,
    issues: allIssues,
  };

  fs.mkdirSync(reportDir, { recursive: true });
  fs.writeFileSync(path.join(reportDir, "latest-report.json"), JSON.stringify(report, null, 2));

  const md = [
    `# La Cà Đà Nẵng — SEO / AEO / GEO Automated Report`,
    ``,
    `- **Checked At**: \`${checkedAt}\``,
    `- **Target Origin**: ${origin}`,
    `- **Scores**: Overall **${overallScore}/100** (Uptime: ${uptimeScore}, SEO: ${seoScore}, AEO: ${aeoScore}, GEO: ${geoScore})`,
    `- **Sitemap URLs**: ${sitemapUrls.length}`,
    `- **IndexNow Verified**: ${indexNowOk ? "YES" : "NO"}`,
    `- **llms.txt / llms-full.txt**: ${llmsRes.status} / ${llmsFullRes.status}`,
    ``,
    `## Page Checks`,
    `| Page | Status | Time | Desc Len | JSON-LD Types | Issues |`,
    `|---|---:|---:|---:|---|---:|`,
    ...pages.map(
      (p) =>
        `| ${p.name} | ${p.status} | ${p.ms}ms | ${p.descLen} | ${p.jsonLdTypes.join(", ") || "-"} | ${p.issues.length} |`
    ),
    ``,
    `## API Health`,
    ...apiHealth.map((a) => `- \`${a.name}\`: HTTP ${a.status} (${a.ms}ms)`),
    ``,
    `## Detected Issues (${allIssues.length})`,
    ...(allIssues.length === 0
      ? ["- No issues detected."]
      : allIssues.map((i) => `- **[${i.severity.toUpperCase()}] ${i.code}**: ${i.detail}`)),
    ``,
  ].join("\n");

  fs.writeFileSync(path.join(reportDir, "latest-report.md"), md);
  console.log(md);

  if (strictMode && allIssues.some((i) => i.severity === "high")) {
    process.exitCode = 1;
  }
}

runAudit().catch((err) => {
  console.error("SEO Audit failed:", err);
  process.exitCode = 1;
});
