"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, House, MapPin, Navigation, Star, Tag, ChevronRight } from "lucide-react";
import type { DiscoveryLocale, DiscoveryPlace } from "@/lib/data/discovery-contract";
import { placePath } from "@/lib/seo/site";
import { translate } from "@/lib/i18n/messages";
import { sendGaEvent } from "@/lib/analytics/ga4";
import type { PlaceLink } from "@/lib/data/place-browse";
import { BROWSE_COPY, hubPath, slugOf } from "@/lib/seo/browse";
import {
  clearDiscoverySelection,
  clearNavSource,
  clearNowItinerarySnapshot,
  getCategoryFallback,
  getValidNowItinerarySnapshot,
  resolveBackTarget,
  setPendingReturnRestore,
  setPendingNowRestore,
} from "@/lib/navigation/nav-state";
import { PlaceDetailBottomNav } from "./PlaceDetailBottomNav";
import { PlaceLinkList } from "./PlaceLinkList";
import { SUPPORTED_LOCALES, documentLangForLocale } from "@/lib/i18n/locales";

const DETAIL_LANGUAGES = {
  vi: "Tiếng Việt",
  en: "English",
  ko: "한국어",
  ru: "Русский",
  zh: "简体中文",
} as const;

export function PlaceDetail({
  place,
  locale,
  related = [],
}: {
  place: DiscoveryPlace;
  locale: DiscoveryLocale;
  related?: PlaceLink[];
}) {
  const seen = useRef("");
  useEffect(() => {
    const key = `${place.id}:${locale}`;
    if (seen.current !== key) {
      seen.current = key;
      sendGaEvent("place_detail_viewed", { place_id: place.id, locale });
    }
  }, [place.id, locale]);

  const [backTarget, setBackTarget] = useState(() => getCategoryFallback(place, locale));

  useEffect(() => {
    setBackTarget(resolveBackTarget(place, locale));
  }, [place, locale]);

  const backLabel = backTarget.isFallback
    ? translate(locale, "action.viewCategory")
    : translate(locale, "action.back");

  const handleBackClick = () => {
    if (backTarget.href === "/" || backTarget.href.startsWith("/?")) {
      setPendingReturnRestore(true);
      if (getValidNowItinerarySnapshot()) {
        setPendingNowRestore(true);
      }
    }
  };

  const handleHomeClick = () => {
    clearDiscoverySelection();
    clearNavSource();
    clearNowItinerarySnapshot();
    setPendingReturnRestore(false);
    setPendingNowRestore(false);
  };

  const number = new Intl.NumberFormat(locale);
  const browseCopy = BROWSE_COPY[locale];
  const sectionLabel = browseCopy.sections[place.section];
  const sectionHref = hubPath(slugOf(place.section), 1, locale);

  return (
    <>
      <main
        lang={documentLangForLocale(locale)}
        className="max-w-3xl mx-auto p-4 sm:p-6 pb-[calc(5.5rem+env(safe-area-inset-bottom,0px))] md:pb-10 space-y-5 break-words [overflow-wrap:anywhere]"
      >
        {/* Top desktop navigation header (hidden on mobile, uses bottom nav instead) */}
        <div className="flex items-center justify-end md:justify-between gap-3 flex-wrap">
          <div className="hidden md:flex items-center gap-3">
            <Link
              href={backTarget.href}
              onClick={handleBackClick}
              className="inline-flex min-h-[44px] items-center gap-1.5 text-sky-700 hover:text-sky-800 font-semibold text-sm transition-colors"
            >
              <ArrowLeft aria-hidden="true" className="w-4 h-4 shrink-0" />
              <span>{backLabel}</span>
            </Link>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <Link
              href="/"
              onClick={handleHomeClick}
              className="inline-flex min-h-[44px] items-center gap-1.5 text-slate-600 hover:text-slate-900 font-medium text-sm transition-colors"
            >
              <House aria-hidden="true" className="w-4 h-4 shrink-0" />
              <span>{translate(locale, "action.home")}</span>
            </Link>
          </div>

          <nav aria-label={translate(locale, "language.label")} className="flex flex-wrap gap-1.5">
            {SUPPORTED_LOCALES.map((l) => (
              <a
                key={l}
                href={placePath(place.id, l)}
                hrefLang={documentLangForLocale(l)}
                onClick={() =>
                  sendGaEvent("language_changed", {
                    locale: l,
                    language_mode: "manual",
                  })
                }
                aria-current={l === locale ? "page" : undefined}
                className={`min-h-[40px] inline-flex items-center px-3 py-1 text-xs rounded-full border transition-colors ${
                  l === locale
                    ? "bg-sky-50 border-sky-300 font-bold text-sky-900 shadow-2xs"
                    : "bg-white border-slate-200 text-slate-700 hover:border-sky-200 hover:bg-sky-50/40"
                }`}
              >
                {DETAIL_LANGUAGES[l]}
              </a>
            ))}
          </nav>
        </div>

        {/* Accessible Breadcrumb */}
        <nav aria-label={translate(locale, "detail.breadcrumb")} className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 px-0.5">
          <Link href="/" onClick={handleHomeClick} className="hover:text-sky-700 font-medium">
            La Cà Đà Nẵng
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
          <a href={sectionHref} className="hover:text-sky-700 font-medium">
            {sectionLabel}
          </a>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
          <span aria-current="page" className="text-slate-800 font-semibold">
            {place.name}
          </span>
        </nav>

        {/* Main Venue Bento Card */}
        <article className="laca-bento-card rounded-[24px] p-5 sm:p-7 space-y-5">
          {/* Category & Area Pills */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-sky-50 text-sky-800 border border-sky-200/80">
              {place.typeLabel || sectionLabel}
            </span>
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200/80">
              <MapPin className="w-3.5 h-3.5 text-sky-600 shrink-0" aria-hidden="true" />
              <span>{place.area.name}</span>
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight leading-snug">
            {place.name}
          </h1>

          {place.translationFallback && locale !== "vi" && (
            <p className="text-xs sm:text-sm text-amber-800 bg-amber-50/90 border border-amber-200/90 rounded-2xl px-3.5 py-2.5 leading-relaxed">
              {locale === "ru"
                ? "Название и адрес сохранены на вьетнамском языке для удобства ориентирования и заказа транспорта."
                : locale === "zh"
                ? "为方便问路与出行乘车，地点名称与地址保持越南语原文显示。"
                : locale === "ko"
                ? "길 찾기 및 차량 이용 시 원활한 소통을 위해 상호명과 주소는 베트남어 원문으로 표시됩니다."
                : "Venue name and address are shown in original Vietnamese to assist with local directions and transport."}
            </p>
          )}

          {/* Address & Optional Rating Bento Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <div className={`${place.rating != null || place.reviewCount != null ? "sm:col-span-7" : "sm:col-span-12"} rounded-2xl bg-slate-50/90 border border-slate-200/70 p-4 space-y-1`}>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                {translate(locale, "detail.address")}
              </p>
              <p className="text-sm sm:text-base font-medium text-slate-800 leading-relaxed">
                {place.address}
              </p>
            </div>

            {(place.rating != null || place.reviewCount != null) && (
              <div className="sm:col-span-5 rounded-2xl bg-amber-50/70 border border-amber-200/80 p-4 flex flex-col justify-center space-y-1">
                {place.rating != null && (
                  <p className="inline-flex items-center gap-1.5 text-sm sm:text-base font-bold text-amber-950">
                    <Star className="w-4 h-4 text-amber-500 fill-amber-400 shrink-0" aria-hidden="true" />
                    <span>
                      {translate(locale, "card.googleRating")}: {number.format(place.rating)}/5
                    </span>
                  </p>
                )}
                {place.reviewCount != null && (
                  <p className="text-xs sm:text-sm font-medium text-amber-900">
                    {number.format(place.reviewCount)} {translate(locale, "card.reviews")}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Tags */}
          {place.tags.length > 0 && (
            <ul className="flex flex-wrap gap-2" aria-label={translate(locale, "card.tagsAria")}>
              {place.tags.map((t) => (
                <li
                  key={t.code}
                  className="inline-flex items-center gap-1.5 bg-sky-50/80 border border-sky-200/70 text-sky-900 rounded-full px-3 py-1 text-xs font-semibold"
                >
                  <Tag className="w-3 h-3 text-sky-600 shrink-0" aria-hidden="true" />
                  <span>{t.label}</span>
                </li>
              ))}
            </ul>
          )}

          {/* Description */}
          {place.description && (
            <div className="rounded-2xl bg-slate-50/60 border border-slate-200/60 p-4">
              <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                {place.description}
              </p>
            </div>
          )}

          {/* Primary Google Maps CTA */}
          <a
            href={place.googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              sendGaEvent("place_detail_maps_clicked", {
                place_id: place.id,
                locale,
              })
            }
            className="min-h-[48px] flex items-center justify-center gap-2 rounded-2xl px-5 py-3.5 bg-gradient-to-r from-sky-500 to-sky-600 hover:from-sky-600 hover:to-sky-700 active:scale-[0.99] text-white font-bold text-sm sm:text-base shadow-sm transition-all"
          >
            <Navigation className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{translate(locale, "action.maps")}</span>
          </a>
        </article>

        {/* Related Places in same area */}
        {related.length > 0 && (
          <section aria-labelledby="related-places" className="space-y-3 pt-2">
            <h2 id="related-places" className="text-lg font-extrabold text-slate-900 tracking-tight px-0.5">
              {browseCopy.related(place.area.name)}
            </h2>
            <PlaceLinkList
              places={related}
              locale={locale}
              currentPath={placePath(place.id, locale)}
              navType="place"
            />
          </section>
        )}
      </main>

      {/* Mobile fixed bottom navigation bar */}
      <PlaceDetailBottomNav place={place} locale={locale} />
    </>
  );
}
