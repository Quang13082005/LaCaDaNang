"use client";

import React from "react";
import { ChevronDown, Compass, MapPin, HelpCircle } from "lucide-react";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { BROWSE_COPY, BROWSE_SLUGS, hubPath } from "@/lib/seo/browse";

export const HomeIntro: React.FC = () => {
  const { t, locale } = useLocale();
  const browseCopy = BROWSE_COPY[locale];

  const faqs = [
    { q: t("home.intro.faq1.q"), a: t("home.intro.faq1.a") },
    { q: t("home.intro.faq2.q"), a: t("home.intro.faq2.a") },
    { q: t("home.intro.faq3.q"), a: t("home.intro.faq3.a") },
  ];

  return (
    <section
      aria-labelledby="home-intro-heading"
      className="w-full mt-5 space-y-3.5 text-left"
    >
      {/* Top Bento Row: Discovery Guide + Directory Quick Links */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5">
        {/* Bento Tile 1: Editorial Intro & 3-Step Guide */}
        <div className="md:col-span-7 laca-bento-card rounded-[22px] p-4 sm:p-5 flex flex-col justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-sky-50 border border-sky-200/70 text-sky-800 text-[11px] font-bold mb-2.5">
              <Compass className="w-3.5 h-3.5 text-sky-600 shrink-0" aria-hidden="true" />
              <span>La Cà Đà Nẵng</span>
            </div>
            <h2
              id="home-intro-heading"
              className="text-base sm:text-lg font-extrabold text-slate-900 tracking-tight"
            >
              {t("home.intro.title")}
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
              {t("home.intro.description")}
            </p>
          </div>

          <div className="mt-4 pt-3.5 border-t border-slate-100">
            <h3 className="text-xs sm:text-sm font-bold text-slate-800">
              {t("home.intro.guideTitle")}
            </h3>
            <ol className="mt-2 space-y-1.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
              <li>{t("home.intro.guideStep1")}</li>
              <li>{t("home.intro.guideStep2")}</li>
              <li>{t("home.intro.guideStep3")}</li>
            </ol>
          </div>
        </div>

        {/* Bento Tile 2: Crawlable Category Directory Shortcuts */}
        <div className="md:col-span-5 laca-bento-card rounded-[22px] p-4 sm:p-5 flex flex-col justify-between gap-4 bg-gradient-to-br from-white via-sky-50/40 to-amber-50/30">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-sky-50 border border-sky-200/70 text-sky-800 text-[11px] font-bold mb-3">
              <MapPin className="w-3.5 h-3.5 text-sky-600 shrink-0" aria-hidden="true" />
              <span>{t("home.intro.directoryTitle")}</span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {(["eat", "cafe", "go", "stay"] as const).map((slug) => {
                const label = browseCopy.sections[BROWSE_SLUGS[slug]];
                return (
                  <a
                    key={slug}
                    href={hubPath(slug, 1, locale)}
                    aria-label={`${label} — ${browseCopy.navLabel}`}
                    className="min-h-[44px] px-3 py-2.5 rounded-xl bg-white hover:bg-sky-50 border border-slate-200/90 hover:border-sky-300 text-xs sm:text-sm font-semibold text-slate-800 hover:text-sky-800 transition-colors flex items-center justify-between gap-1.5 shadow-2xs"
                  >
                    <span>{label}</span>
                    <span className="text-sky-600 text-xs" aria-hidden="true">→</span>
                  </a>
                );
              })}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200/70 space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              {browseCopy.navLabel}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {["Hải Châu", "Sơn Trà", "Ngũ Hành Sơn", "Thanh Khê", "Liên Chiểu"].map((area) => (
                <span
                  key={area}
                  className="px-2 py-0.5 rounded-full bg-white/90 border border-slate-200/80 text-[11px] font-medium text-slate-600"
                >
                  {area}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bento Row: AEO Answer-Ready FAQ Accordion (<details>/<summary>) */}
      <div className="laca-bento-card rounded-[22px] p-4 sm:p-5">
        <div className="flex items-center gap-2 mb-3">
          <HelpCircle className="w-4 h-4 text-sky-600 shrink-0" aria-hidden="true" />
          <h3 className="text-xs sm:text-sm font-bold text-slate-800">
            {t("home.intro.faqTitle")}
          </h3>
        </div>
        <div className="divide-y divide-slate-100">
          {faqs.map((item, idx) => (
            <details key={idx} name="laca-home-faq" className="group py-2.5 first:pt-0 last:pb-0">
              <summary className="list-none cursor-pointer min-h-[44px] flex items-center justify-between gap-3 text-xs sm:text-sm font-semibold text-slate-800 hover:text-sky-700 transition-colors select-none">
                <span>{item.q}</span>
                <ChevronDown
                  className="w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 group-open:rotate-180 group-open:text-sky-600"
                  aria-hidden="true"
                />
              </summary>
              <p className="pt-1.5 pb-1 text-xs sm:text-sm text-slate-600 leading-relaxed">
                {item.a}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
};
