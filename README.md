# La Cà Đà Nẵng (`lacadanang.quangdev.id.vn`)

Web app gợi ý địa điểm **ăn uống, cà phê, vui chơi và lưu trú** tại Đà Nẵng — ưu tiên trải nghiệm một tay trên di động, dữ liệu trung thực và tối ưu toàn diện cho **SEO, AEO (Answer Engine Optimization) và GEO (Generative Engine Optimization)**.

## Stack & Kiến trúc chính

- **Framework**: Next.js `15.5.28` (App Router) + React `19.0.0` + Tailwind CSS
- **Runtime / Deploy target**: Cloudflare Workers thông qua OpenNext Cloudflare (`1.20.7`), cấu hình tại `wrangler.jsonc` (`la-ca-da-nang` / `la-ca-da-nang-preview`, `ASSETS` binding, `APP_ENV`)
- **Đa ngôn ngữ (`src/lib/i18n/locales.ts`)**: 5 ngôn ngữ (`vi`, `en`, `ko`, `ru`, `zh` với `zh-Hans`)
- **Thiết kế giao diện (Qiaomu UI Learn)**: Bento Grid, Liquid Glass control layers, Skeleton loading, Accordion FAQ và Breadcrumbs (`src/styles/globals.css`, `src/app/page.tsx`, `src/components/home/HomeClient.tsx`)
- **Phân tích & Đo lường**: Google Analytics 4 (`G-P1VYVC5YZE`, chỉ kích hoạt trên host `lacadanang.quangdev.id.vn` sau khi `getGaConsent() === "granted"`), tùy chọn xác thực Bing qua biến môi trường `BING_SITE_VERIFICATION` (`msvalidate.01`)
- **Định vị thông minh (`src/lib/geo/request-location.ts`)**: Thử định vị chính xác cao trong `4.5s`, tự động fallback sang chế độ mạng/tiết kiệm pin (`3.5s`, `maximumAge: 120000`) trong tổng giới hạn `8s`

## Tối ưu SEO, AEO & GEO

- **Metadata & Structured Data (JSON-LD)**:
  - `src/lib/seo/site.ts`: `WebSite`, `Organization`, `TouristDestination`, `FAQPage`
  - `src/lib/seo/browse.ts` & `src/app/browse/[section]/page.tsx`: mô tả đầy đủ theo từng chuyên mục + `browseBreadcrumbJsonLd` + Breadcrumbs
  - `src/lib/seo/place.ts` & `src/app/places/[id]/page.tsx`: meta description tối ưu độ dài, `x-default`, `containedInPlace`, `keywords`, `aggregateRating`, `placeBreadcrumbJsonLd`
- **AI / GEO Discovery Endpoints**:
  - `src/app/llms.txt/route.ts` (`/llms.txt`)
  - `src/app/llms-full.txt/route.ts` (`/llms-full.txt`)
  - `src/app/robots.ts` (`/robots.txt`) & `src/app/sitemap.ts` (`/sitemap.xml` có `x-default` và fallback an toàn khi DB gián đoạn)
- **IndexNow (Bing & AI search)**:
  - `src/lib/seo/indexnow.ts` và key verification tại `public/8f3c2d9e4a1b7056c8e2f4a91d3b6e07.txt`
- **Cloudflare Edge Caching (`next.config.ts`)**:
  - Gắn `Cache-Control: public, max-age=300, s-maxage=3600, stale-while-revalidate=86400` cho `/sitemap.xml`, `/browse/:section*`, `/places/:id*` để giảm tải truy vấn trực tiếp vào database

## Công cụ tự động theo dõi & tối ưu SEO (`scripts/seo-ops/`)

- **Kiểm tra SEO / AEO / GEO & hiệu năng endpoint**:
  - `npm run seo:audit` — chạy `scripts/seo-ops/audit.mjs` kiểm tra live site (`https://lacadanang.quangdev.id.vn`)
  - `npm run seo:audit:local` — chạy kiểm tra trên server local (`http://127.0.0.1:3000`)
- **Đẩy URL sang IndexNow**:
  - `npm run seo:indexnow:dry` — chạy thử `scripts/seo-ops/indexnow-submit.mjs` không gửi request thật
  - `npm run seo:indexnow` — gửi danh sách URL mới/cập nhật lên IndexNow
- **GitHub Actions định kỳ**: `.github/workflows/seo-monitor.yml` (cron hàng tuần `0 2 * * 1` UTC và hỗ trợ `workflow_dispatch`)

## Lệnh phát triển & kiểm thử

```bash
npm install
npm run typecheck
npm run lint
npx vitest run
node --test scripts/build/build-safety.test.cjs
npm run build
```

> Biến môi trường công khai được kiểm soát nghiêm ngặt qua `scripts/build/public-env.json` và `scripts/build/safe-build.cjs` (hiện chỉ cho phép `NEXT_PUBLIC_GA_MEASUREMENT_ID`). Không commit `.env.local` hoặc file dữ liệu thô (`*.xlsx`, `LA_CA_FINAL_IMPORT_*.json`).

## Ghi chú về Database & Hướng di chuyển tiếp theo

Việc các route `/sitemap.xml`, `/browse/*`, `/places/*` trước đây chạy động hoàn toàn khiến mọi lượt crawl từ bot đi thẳng vào Neon Free Tier và dẫn tới giới hạn quota (HTTP `402`). Edge `Cache-Control` trong `next.config.ts` giúp giảm mạnh số hit trực tiếp; khi chuyển database ở bước kế tiếp, có thể cân nhắc:

1. **Cloudflare D1**: Chạy sát Cloudflare Worker, miễn phí hào phóng cho workload đọc nhiều, không còn chi phí kết nối mạng ngoài biên.
2. **Static Bundled JSON / R2 + SQLite Read-only**: Phù hợp với tập ~1.500–5.000 địa điểm ít thay đổi theo giây, cho tốc độ phản hồi gần như tức thì và zero DB cold-start.
3. **Neon Postgres + Cache lớp biên**: Giữ nguyên SQL hiện tại nếu cần tính năng Postgres mở rộng, kết hợp `s-maxage` + `stale-while-revalidate` hoặc nâng cấp gói khi lưu lượng tăng.
