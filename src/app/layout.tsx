import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import { LocaleProvider } from "@/components/i18n/LocaleProvider";
import "@/styles/globals.css";
import { GoogleAnalytics } from "@/components/analytics/GoogleAnalytics";
import { AnalyticsConsentBanner } from "@/components/analytics/AnalyticsConsentBanner";
import { siteOrigin } from "@/lib/seo/site";

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-be-vietnam-pro",
  display: "swap",
});

const HOME_TITLE = "La Cà Đà Nẵng — Gợi ý ăn uống, cà phê, vui chơi & lưu trú trong 3 chạm";
const HOME_DESCRIPTION =
  "La Cà Đà Nẵng giúp bạn tìm quán ăn ngon, cà phê, điểm vui chơi và lưu trú tại Đà Nẵng chỉ trong 3 lần chạm, kèm địa chỉ thực tế và chỉ đường Google Maps.";

const verification: Metadata["verification"] =
  process.env.GOOGLE_SITE_VERIFICATION || process.env.BING_SITE_VERIFICATION
    ? {
        ...(process.env.GOOGLE_SITE_VERIFICATION
          ? { google: process.env.GOOGLE_SITE_VERIFICATION }
          : {}),
        ...(process.env.BING_SITE_VERIFICATION
          ? { other: { "msvalidate.01": process.env.BING_SITE_VERIFICATION } }
          : {}),
      }
    : undefined;

export const metadata: Metadata = {
  metadataBase: new URL(siteOrigin()),
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/brand/icon-32.png", type: "image/png", sizes: "32x32" },
      { url: "/brand/icon-192.png", type: "image/png", sizes: "192x192" },
    ],
    apple: [
      { url: "/brand/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  openGraph: {
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    url: siteOrigin() + "/",
    type: "website",
    locale: "vi_VN",
    images: [
      {
        url: "/og/la-ca-da-nang-og.png",
        width: 1200,
        height: 630,
        alt: "La Cà Đà Nẵng — Khám phá Đà Nẵng theo cách của bạn",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    images: ["/og/la-ca-da-nang-og.png"],
  },
  verification,
  title: HOME_TITLE,
  description: HOME_DESCRIPTION,
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#0EA5E9",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className={beVietnamPro.variable}>
      <body className="min-h-screen text-slate-900 antialiased font-sans">
        <LocaleProvider>
          {children}
          <AnalyticsConsentBanner />
        </LocaleProvider>
        <GoogleAnalytics />
      </body>
    </html>
  );
}
