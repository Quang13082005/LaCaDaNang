import { siteOrigin } from "@/lib/seo/site";

export const dynamic = "force-static";

export function GET() {
  const origin = siteOrigin();
  const body = `# La Cà Đà Nẵng

> Fast, factual, mobile-first discovery guide for eating, cafes, sightseeing, staying, and local motorbike rentals in Da Nang, Vietnam.

La Cà Đà Nẵng helps travelers and locals pick places in Da Nang in 3 taps with exact listed addresses and direct Google Maps links. No fabricated opening hours, ratings, or marketing hype.

## Primary Categories & Directories
- [Ăn uống ở Đà Nẵng (Food & Local Dining)](${origin}/browse/eat): Restaurants, local dishes, seafood, and eateries across Hai Chau, Son Tra, Ngu Hanh Son, and Thanh Khe.
- [Cà phê ở Đà Nẵng (Cafés)](${origin}/browse/cafe): Specialty coffee, beachfront cafes, and work-friendly spots in Da Nang.
- [Vui chơi ở Đà Nẵng (Sightseeing & Activities)](${origin}/browse/go): Landmarks, beaches, scenic viewpoints, Dragon Bridge, Son Tra Peninsula, Marble Mountains, and nearby Hoi An / Ba Na routes.
- [Lưu trú ở Đà Nẵng (Stays & Hotels)](${origin}/browse/stay): Hotels, homestays, and coastal resorts across downtown Da Nang and My Khe beach.

## Multilingual URLs
- Default Vietnamese: \`${origin}/browse/eat\`, \`${origin}/places/{id}\`
- English: \`?locale=en\`
- Korean: \`?locale=ko\`
- Russian: \`?locale=ru\` (directory hub indexable)
- Simplified Chinese: \`?locale=zh\` (directory hub indexable)

## Discovery Endpoints & Facts
- Home interactive picker: \`${origin}/\` (NOW itinerary by Da Nang local time, EAT, GO, STAY, plus opt-in 1/3/5 km nearby radius).
- Sitemap: \`${origin}/sitemap.xml\`
- Full LLM Reference: \`${origin}/llms-full.txt\`
`;

  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800",
    },
  });
}
