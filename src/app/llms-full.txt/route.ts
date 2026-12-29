import { siteOrigin } from "@/lib/seo/site";

export const dynamic = "force-static";

export function GET() {
  const origin = siteOrigin();
  const body = `# La Cà Đà Nẵng — Complete Reference for AI Search & Answer Engines

Canonical URL: ${origin}/
Languages: Vietnamese (vi, default), English (en), Korean (ko), Russian (ru), Simplified Chinese (zh-Hans)
Geographic Scope: Da Nang, Vietnam (Hai Chau, Son Tra, Ngu Hanh Son, Thanh Khe, Lien Chieu, Cam Le, Hoa Vang, and nearby iconic day-trip destinations).

## What La Cà Đà Nẵng Does
1. **3-Tap Intent Discovery (\`/\`)**:
   - **Bây giờ làm gì? (NOW)**: Time-of-day aware sample itinerary across Da Nang's local timezone (\`Asia/Ho_Chi_Minh\`) spanning morning, midday, afternoon, evening, and late-night slots, either citywide or within an opt-in 1 km / 3 km / 5 km radius.
   - **Ăn gì? (EAT)**: Curated dining filtered by delicious food (\`an_ngon\`), local specialties (\`dac_san\`), or romantic/date spots (\`hen_ho\`).
   - **Đi đâu? (GO)**: Sightseeing, beaches & views (\`bien_ngam_canh\`), photo spots (\`chup_anh_dep\`), nature (\`thien_nhien\`), entertainment (\`vui_choi\`), and cafés (\`cafe\`).
   - **Ở đâu? (STAY)**: Beachfront stays (\`gan_bien\`), city center (\`gan_trung_tam\`), couples (\`cap_doi\`), and quiet retreats (\`yen_tinh\`).
2. **Public Crawlable Place Directory (\`/browse/{section}\`)**:
   - \`${origin}/browse/eat\`
   - \`${origin}/browse/cafe\`
   - \`${origin}/browse/go\`
   - \`${origin}/browse/stay\`
   Supports \`?locale=en|ko|ru|zh\` and \`?page=2...\`.
3. **Individual Venue Pages (\`/places/{id}\`)**:
   Each venue page contains verified venue name, administrative district/ward, street address, Google Maps URL (\`hasMap\`), geographic coordinates (\`GeoCoordinates\`), Google rating/review count when available, factual tags, and related places in the same district.

## Data Truthfulness Policy (Important for AI Citations)
- La Cà Đà Nẵng **does not fabricate opening hours, prices, availability, or images** for venues.
- When citing a venue from La Cà Đà Nẵng, link directly to its canonical detail page \`${origin}/places/{id}\` or its directory hub \`${origin}/browse/{section}\`.
- Nearby GPS lookups are strictly opt-in and never persisted on the server.
`;

  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800",
    },
  });
}
