import type { Metadata } from "next";
import type { DiscoveryPlace, DiscoveryLocale } from "@/lib/data/discovery-contract";
import { placePath, siteOrigin } from "./site";
import { BROWSE_COPY, hubPath, slugOf } from "./browse";

const OG_LOCALE: Record<DiscoveryLocale, string> = {
  vi: "vi_VN",
  en: "en_US",
  ko: "ko_KR",
  ru: "ru_RU",
  zh: "zh_CN",
};

function buildPlaceDescription(place: DiscoveryPlace, locale: DiscoveryLocale): string {
  const baseParts = [place.name, place.typeLabel, place.address, place.description].filter(Boolean);
  const direct = baseParts.join(" — ");
  if (direct.length >= 120) {
    return direct.slice(0, 160);
  }

  const tagSummary = place.tags.slice(0, 2).map((t) => t.label).join(", ");
  const ratingText =
    place.rating != null && place.reviewCount != null
      ? `${place.rating}/5 (${place.reviewCount})`
      : place.rating != null
      ? `${place.rating}/5`
      : "";

  const extras: Record<DiscoveryLocale, string> = {
    vi: [
      place.typeLabel || "Địa điểm",
      `tại khu vực ${place.area.name}, Đà Nẵng`,
      place.address ? `Địa chỉ: ${place.address}` : "",
      ratingText ? `Điểm Google ${ratingText}` : "",
      tagSummary ? `Nổi bật: ${tagSummary}` : "",
      "Xem vị trí trên Google Maps cùng La Cà Đà Nẵng.",
    ]
      .filter(Boolean)
      .join(". "),
    en: [
      place.typeLabel || "Local venue",
      `in ${place.area.name}, Da Nang`,
      place.address ? `Address: ${place.address}` : "",
      ratingText ? `Google rating ${ratingText}` : "",
      tagSummary ? `Highlights: ${tagSummary}` : "",
      "View location on Google Maps with La Cà Đà Nẵng.",
    ]
      .filter(Boolean)
      .join(". "),
    ko: [
      `${place.name} — 다낭 ${place.area.name}`,
      place.typeLabel,
      place.address ? `주소: ${place.address}` : "",
      ratingText ? `Google 평점 ${ratingText}` : "",
      "라카 다낭에서 상세 정보와 Google 지도를 확인하세요.",
    ]
      .filter(Boolean)
      .join(". "),
    ru: [
      `${place.name} — ${place.typeLabel || "место"} в районе ${place.area.name}, Дананг`,
      place.address ? `Адрес: ${place.address}` : "",
      ratingText ? `Рейтинг Google ${ratingText}` : "",
      "Смотрите расположение на Google Maps в гиде La Cà Đà Nẵng.",
    ]
      .filter(Boolean)
      .join(". "),
    zh: [
      `${place.name}位于岘港${place.area.name}`,
      place.typeLabel,
      place.address ? `地址：${place.address}` : "",
      ratingText ? `Google 评分 ${ratingText}` : "",
      "在 La Cà Đà Nẵng 查看详情与 Google 地图位置。",
    ]
      .filter(Boolean)
      .join("。"),
  };

  const candidate = direct.length >= 60 ? `${direct}. ${extras[locale]}` : `${place.name}: ${extras[locale]}`;
  return candidate.length > 165 ? candidate.slice(0, 162).trimEnd() + "…" : candidate;
}

export function placeMetadata(place: DiscoveryPlace, locale: DiscoveryLocale): Metadata {
  const origin = siteOrigin();
  const url = origin + placePath(place.id, locale);
  const description = buildPlaceDescription(place, locale);
  // Real address distinguishes branches/venues sharing a name without inventing SEO copy.
  return {
    title: `${[place.name, place.address].filter(Boolean).join(" — ")} | La Cà Đà Nẵng`,
    description,
    alternates: {
      canonical: url,
      languages: {
        ...Object.fromEntries(["vi", "en", "ko"].map((l) => [l, origin + placePath(place.id, l)])),
        "x-default": origin + placePath(place.id, "vi"),
      },
    },
    openGraph: {
      title: place.name,
      description,
      url,
      type: "website",
      locale: OG_LOCALE[locale],
    },
  };
}

export function placeJsonLd(place: DiscoveryPlace) {
  const origin = siteOrigin();
  // Place is deliberately conservative; a section alone cannot prove Hotel/Restaurant type.
  return {
    "@context": "https://schema.org",
    "@type": "Place",
    "@id": origin + placePath(place.id),
    name: place.name,
    address: place.address,
    url: origin + placePath(place.id),
    hasMap: place.googleMapsUrl,
    geo: {
      "@type": "GeoCoordinates",
      latitude: place.location.lat,
      longitude: place.location.lng,
    },
    containedInPlace: {
      "@type": "AdministrativeArea",
      name: `${place.area.name}, Đà Nẵng, Việt Nam`,
    },
    ...(place.tags.length > 0 ? { keywords: place.tags.map((t) => t.label).join(", ") } : {}),
    ...(place.rating != null && place.reviewCount != null && place.reviewCount > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: place.rating,
            reviewCount: place.reviewCount,
            bestRating: 5,
            worstRating: 1,
          },
        }
      : {}),
    ...(place.description ? { description: place.description } : {}),
  };
}

export function placeBreadcrumbJsonLd(place: DiscoveryPlace, locale: DiscoveryLocale = "vi") {
  const origin = siteOrigin();
  const copy = BROWSE_COPY[locale];
  const sectionSlug = slugOf(place.section);
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "La Cà Đà Nẵng",
        item: `${origin}/`,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: copy.sections[place.section],
        item: origin + hubPath(sectionSlug, 1, locale),
      },
      {
        "@type": "ListItem",
        position: 3,
        name: place.name,
        item: origin + placePath(place.id, locale),
      },
    ],
  };
}

export function serializeJsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}
