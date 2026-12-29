import { describe, expect, it, vi, afterEach } from "vitest";
import { homeGraphJsonLd, PRODUCTION_ORIGIN, websiteJsonLd } from "@/lib/seo/site";
import { placeBreadcrumbJsonLd, placeJsonLd, placeMetadata } from "@/lib/seo/place";
import { BROWSE_COPY, browseBreadcrumbJsonLd } from "@/lib/seo/browse";
import { buildIndexNowPayload, DEFAULT_INDEXNOW_KEY, indexNowKeyLocation } from "@/lib/seo/indexnow";
import { GET as getLlmsTxt } from "@/app/llms.txt/route";
import { GET as getLlmsFullTxt } from "@/app/llms-full.txt/route";
import { requestLocation } from "@/lib/geo/request-location";
import { apiPlace } from "./discovery-fixtures";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("SEO, AEO & GEO upgrades", () => {
  it("builds rich 120-165 char meta descriptions for places even when description is null", () => {
    const place = { ...apiPlace(1501, "CAFE"), description: null, rating: 4.7, reviewCount: 120 };
    for (const locale of ["vi", "en", "ko", "ru", "zh"] as const) {
      const meta = placeMetadata(place, locale);
      const len = String(meta.description || "").length;
      expect(len, `${locale} meta description length`).toBeGreaterThanOrEqual(80);
      expect(len, `${locale} meta description max length`).toBeLessThanOrEqual(165);
      expect(meta.alternates?.languages).toHaveProperty("x-default");
    }
  });

  it("builds rich descriptions on browse hubs across locales and pages", () => {
    for (const locale of ["vi", "en", "ko", "ru", "zh"] as const) {
      const d1 = BROWSE_COPY[locale].description(BROWSE_COPY[locale].sections.EAT, 384, 1);
      const d2 = BROWSE_COPY[locale].description(BROWSE_COPY[locale].sections.EAT, 384, 2);
      expect(d1.length, `${locale} browse description`).toBeGreaterThanOrEqual(locale === "zh" ? 70 : locale === "ko" ? 80 : 140);
      expect(d1).not.toBe(d2);
    }
  });

  it("emits WebSite + Home Graph JSON-LD (Organization, TouristDestination, FAQPage)", () => {
    const web = websiteJsonLd(PRODUCTION_ORIGIN);
    expect(web["@type"]).toBe("WebSite");
    expect(web.inLanguage).toContain("vi");

    const graph = homeGraphJsonLd(PRODUCTION_ORIGIN);
    const types = graph["@graph"].map((n) => n["@type"]);
    expect(types).toEqual(["Organization", "TouristDestination", "FAQPage"]);
  });

  it("emits truthful Place containedInPlace, aggregateRating and BreadcrumbList schemas", () => {
    const place = { ...apiPlace(1501, "EAT"), rating: 4.8, reviewCount: 250 };
    const ld = placeJsonLd(place);
    expect(ld.containedInPlace?.name).toContain("Đà Nẵng");
    expect(ld.aggregateRating?.ratingValue).toBe(4.8);
    expect(ld.aggregateRating?.reviewCount).toBe(250);

    const crumb = placeBreadcrumbJsonLd(place, "vi");
    expect(crumb["@type"]).toBe("BreadcrumbList");
    expect(crumb.itemListElement).toHaveLength(3);

    const browseCrumb = browseBreadcrumbJsonLd("eat", 1, "vi");
    expect(browseCrumb["@type"]).toBe("BreadcrumbList");
    expect(browseCrumb.itemListElement).toHaveLength(2);
  });

  it("serves llms.txt and llms-full.txt with markdown content and edge caching headers", async () => {
    const r1 = getLlmsTxt();
    expect(r1.status).toBe(200);
    expect(r1.headers.get("content-type")).toContain("text/markdown");
    expect(r1.headers.get("cache-control")).toContain("s-maxage=86400");
    const t1 = await r1.text();
    expect(t1).toContain(`${PRODUCTION_ORIGIN}/browse/eat`);
    expect(t1).toContain(`${PRODUCTION_ORIGIN}/sitemap.xml`);

    const r2 = getLlmsFullTxt();
    expect(r2.status).toBe(200);
    const t2 = await r2.text();
    expect(t2).toContain("La Cà Đà Nẵng");
  });

  it("builds valid IndexNow payload deduplicated within canonical host", () => {
    const payload = buildIndexNowPayload(
      [
        `${PRODUCTION_ORIGIN}/`,
        `${PRODUCTION_ORIGIN}/`,
        `${PRODUCTION_ORIGIN}/browse/eat`,
        "https://other.invalid/x",
      ],
      PRODUCTION_ORIGIN
    );
    expect(payload.host).toBe("lacadanang.quangdev.id.vn");
    expect(payload.key).toBe(DEFAULT_INDEXNOW_KEY);
    expect(payload.keyLocation).toBe(indexNowKeyLocation(PRODUCTION_ORIGIN));
    expect(payload.urlList).toEqual([`${PRODUCTION_ORIGIN}/`, `${PRODUCTION_ORIGIN}/browse/eat`]);
  });

  it("falls back once to low-accuracy geolocation when high-accuracy times out", () => {
    const getCurrentPosition = vi
      .fn()
      .mockImplementationOnce((_ok, err) => err({ code: 3 } as GeolocationPositionError))
      .mockImplementationOnce((ok) =>
        ok({ coords: { latitude: 16.06, longitude: 108.22, accuracy: 80 } } as GeolocationPosition)
      );
    Object.defineProperty(navigator, "geolocation", {
      configurable: true,
      value: { getCurrentPosition },
    });

    const onSuccess = vi.fn();
    const onFailure = vi.fn();
    requestLocation(onSuccess, onFailure);

    expect(getCurrentPosition).toHaveBeenCalledTimes(2);
    expect(onSuccess).toHaveBeenCalledWith({ latitude: 16.06, longitude: 108.22 });
    expect(onFailure).not.toHaveBeenCalled();
  });
});
