// Preview builds advertise the same public canonical site; never infer it from request host.
export const PRODUCTION_ORIGIN = "https://lacadanang.quangdev.id.vn";

export function siteOrigin(value = process.env.SITE_URL): string {
  const url = new URL(value || PRODUCTION_ORIGIN);
  if (url.protocol !== "https:" || url.username || url.password || url.pathname !== "/" || url.search || url.hash) {
    throw new Error("SITE_URL must be an HTTPS origin");
  }
  if (
    url.hostname.endsWith(".workers.dev") ||
    url.hostname === "localhost" ||
    url.hostname === "127.0.0.1" ||
    url.hostname === "[::1]"
  ) {
    throw new Error("SITE_URL must be the public canonical site, not Preview or localhost");
  }
  return url.origin;
}

export function placePath(id: number, locale = "vi"): string {
  return `/places/${id}${locale === "vi" ? "" : `?locale=${locale}`}`;
}

export function parsePlaceId(value: string): number | null {
  if (!/^[1-9]\d*$/.test(value)) return null;
  const id = Number(value);
  return Number.isSafeInteger(id) && id <= 2147483647 ? id : null;
}

export function websiteJsonLd(origin = siteOrigin()) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${origin}/#website`,
    name: "La Cà Đà Nẵng",
    alternateName: ["LaCaDaNang", "lacadanang", "La Ca Da Nang"],
    url: `${origin}/`,
    description:
      "Cẩm nang khám phá địa điểm ăn uống, cà phê, vui chơi và lưu trú tại Đà Nẵng với địa chỉ thực tế và liên kết Google Maps.",
    inLanguage: ["vi", "en", "ko", "ru", "zh-Hans"],
    publisher: { "@id": `${origin}/#organization` },
  };
}

export function homeGraphJsonLd(origin = siteOrigin()) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${origin}/#organization`,
        name: "La Cà Đà Nẵng",
        alternateName: "LaCaDaNang",
        url: `${origin}/`,
        logo: {
          "@type": "ImageObject",
          url: `${origin}/brand/logo.png`,
        },
        areaServed: {
          "@type": "City",
          name: "Đà Nẵng",
          containedInPlace: { "@type": "Country", name: "Vietnam" },
        },
      },
      {
        "@type": "TouristDestination",
        "@id": `${origin}/#destination`,
        name: "Đà Nẵng",
        description:
          "Điểm đến du lịch biển, ẩm thực miền Trung, cà phê và trải nghiệm văn hóa tại miền Trung Việt Nam.",
        url: `${origin}/`,
        geo: {
          "@type": "GeoCoordinates",
          latitude: 16.0544,
          longitude: 108.2022,
        },
        containedInPlace: {
          "@type": "Country",
          name: "Vietnam",
        },
      },
      {
        "@type": "FAQPage",
        "@id": `${origin}/#faq`,
        mainEntity: [
          {
            "@type": "Question",
            name: "La Cà Đà Nẵng gợi ý địa điểm như thế nào?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Bạn chọn nhu cầu (Ăn gì, Đi đâu, Ở đâu hoặc Bây giờ làm gì) và sở thích phù hợp, hệ thống gợi ý tối đa 3 địa điểm thực tế kèm địa chỉ và liên kết Google Maps.",
            },
          },
          {
            "@type": "Question",
            name: "Có tìm được quán ăn, cafe hay điểm chơi gần vị trí hiện tại không?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Có. Khi bật tùy chọn Gần tôi, La Cà Đà Nẵng tìm các địa điểm trong bán kính 1 km, 3 km hoặc 5 km quanh vị trí của bạn tại Đà Nẵng và không lưu tọa độ GPS.",
            },
          },
          {
            "@type": "Question",
            name: "Trang có hỗ trợ danh bạ đầy đủ và đa ngôn ngữ không?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Có. La Cà Đà Nẵng cung cấp danh mục công khai cho Ăn uống, Cà phê, Vui chơi, Lưu trú và hỗ trợ 5 ngôn ngữ: Tiếng Việt, English, 한국어, Русский, 简体中文.",
            },
          },
        ],
      },
    ],
  };
}
