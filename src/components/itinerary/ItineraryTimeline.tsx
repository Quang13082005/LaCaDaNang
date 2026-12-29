import React from "react";
import { Clock, AlertCircle, Navigation } from "lucide-react";
import { RentalSuggestion } from "@/components/rental/RentalSuggestion";
import { ItineraryStop } from "./ItineraryStop";
import { useLocale } from "@/components/i18n/LocaleProvider";
import type { NowData } from "@/lib/now/contract";

export function ItineraryTimeline({ itinerary }: { itinerary: NowData }) {
  const { t } = useLocale();
  return (
    <section
      className="w-full max-w-2xl mx-auto space-y-4 pt-6"
      aria-label={t(`now.${itinerary.slot}`)}
    >
      <div className="rounded-[24px] bg-gradient-to-br from-sky-600 via-sky-700 to-cyan-700 text-white p-5 sm:p-6 shadow-[0_12px_30px_-10px_rgba(2,132,199,0.4)] space-y-2.5">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 border border-white/20 text-xs font-semibold text-sky-50">
          <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{t("intent.now.badge")}</span>
        </div>
        <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">
          {t(`now.${itinerary.slot}`)}
        </h2>
        <p className="text-sm text-sky-50/95 leading-relaxed">{t("now.basedOn")}</p>
        <p className="flex items-start gap-1.5 text-xs sm:text-sm text-amber-100/95 leading-relaxed">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{t("now.hours")}</span>
        </p>
        <p className="flex items-start gap-1.5 text-xs sm:text-sm text-sky-100 leading-relaxed">
          <Navigation className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            {itinerary.meta.mode === "nearby"
              ? t("now.nearbyRadius", { radius: itinerary.meta.radiusKm ?? 5 })
              : t("now.citywide")}
          </span>
        </p>
      </div>

      {itinerary.meta.mode === "nearby" && itinerary.count < 3 && (
        <p
          role="status"
          className="rounded-2xl bg-amber-50 border border-amber-200/80 px-4 py-3 text-xs sm:text-sm text-amber-900 leading-relaxed"
        >
          {t("now.insufficient")}
        </p>
      )}
      <p role="status" className="text-xs sm:text-sm font-medium text-slate-600 px-1">
        {itinerary.count === 0 ? t("results.zero") : t("results.count", { count: itinerary.count })}
      </p>
      <div>
        {itinerary.places.map((stop, index) => (
          <ItineraryStop
            key={stop.id}
            stop={stop}
            index={index}
            isLast={index === itinerary.count - 1}
          />
        ))}
      </div>
      {itinerary.count > 0 && itinerary.places.length > 0 && <RentalSuggestion now />}
    </section>
  );
}
