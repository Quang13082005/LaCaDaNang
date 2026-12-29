import type { Metadata } from "next";
import { HomeClient } from "@/components/home/HomeClient";
import { homeGraphJsonLd, siteOrigin, websiteJsonLd } from "@/lib/seo/site";
import { serializeJsonLd } from "@/lib/seo/place";

export const metadata: Metadata = {
  alternates: {
    canonical: siteOrigin() + "/",
  },
};

export default function HomePage() {
  const origin = siteOrigin();
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(websiteJsonLd(origin)) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(homeGraphJsonLd(origin)) }}
      />
      <HomeClient />
    </>
  );
}
