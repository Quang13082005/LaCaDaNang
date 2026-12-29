import React from "react";
import Image from "next/image";
import { Compass } from "lucide-react";
import { useLocale } from "@/components/i18n/LocaleProvider";

export const Hero: React.FC = () => {
  const { t } = useLocale();

  return (
    <header className="relative w-full rounded-[26px] overflow-hidden shadow-[0_14px_38px_-14px_rgba(2,132,199,0.28)] border border-sky-200/70 bg-slate-900 flex-1 min-h-[196px] max-h-[460px] md:max-h-[340px] flex flex-col">
      {/* Owner artwork, text overlay stays localized across all 5 locales. */}
      <div className="relative w-full flex-1 min-h-[196px]">
        <Image
          src="/images/hero/da-nang-dragon-bridge.webp"
          alt={t("hero.imageAlt")}
          fill
          priority
          sizes="(min-width: 768px) 848px, (min-width: 640px) 464px, calc(100vw - 32px)"
          className="object-cover object-[85%_center]"
        />

        {/* Atmospheric coastal dusk gradient protecting text contrast without hiding the bridge */}
        <div className="absolute inset-0 bg-gradient-to-r from-sky-950/85 via-sky-950/55 to-sky-950/10 pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/65 via-transparent to-sky-950/30 pointer-events-none" />

        {/* Content Container */}
        <div className="absolute inset-0 p-4 sm:p-6 flex flex-col justify-between text-left">
          {/* Liquid Glass Floating City Pill */}
          <div className="flex items-center justify-between gap-2">
            <span className="laca-glass-pill inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] sm:text-xs font-bold tracking-[0.16em] uppercase text-sky-100 shadow-xs">
              <Compass className="w-3.5 h-3.5 text-amber-300 shrink-0" aria-hidden="true" />
              <span>{t("hero.badge")}</span>
            </span>
          </div>

          <div className="my-auto pt-2">
            {/* Brand Name */}
            <h1 className="text-3xl sm:text-4xl md:text-[2.65rem] font-extrabold text-white tracking-tight leading-[1.08] drop-shadow-sm">
              <span className="text-[11px] sm:text-xs font-bold text-amber-300 tracking-[0.24em] uppercase block drop-shadow-xs mb-0.5">
                LA CÀ
              </span>
              <span className="inline-flex flex-col items-start">
                <span>ĐÀ NẴNG</span>
                <span
                  className="w-12 sm:w-14 h-1 bg-gradient-to-r from-amber-300 via-amber-400 to-orange-400 rounded-full mt-1.5 mb-2"
                  aria-hidden="true"
                />
              </span>
            </h1>

            {/* Tagline: Clean, truthful, zero clamp truncation */}
            <p className="text-sm sm:text-[15px] font-medium text-sky-50/95 max-w-[20rem] drop-shadow-sm leading-relaxed">
              {t("hero.description")}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
};
