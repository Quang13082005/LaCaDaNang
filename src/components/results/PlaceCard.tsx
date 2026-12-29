import React from "react";
import { placePath } from "@/lib/seo/site";
import { sendGaEvent } from "@/lib/analytics/ga4";
import {
  saveNavSource,
  saveDiscoverySelection,
  setPendingReturnRestore,
  setPendingNowRestore,
} from "@/lib/navigation/nav-state";
import { MapPin, Navigation, Info, Star } from "lucide-react";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { trackMapsClicked } from "@/lib/analytics/client";
import type { PlaceCardModel } from "@/lib/data/place-card-model";

export interface PlaceCardProps {
  place: PlaceCardModel;
  position?: 1 | 2 | 3;
  intent?: "NOW" | "EAT" | "GO" | "STAY";
  preference?: string;
  isNearby?: boolean;
  radiusKm?: 1 | 3 | 5;
}

export const PlaceCard: React.FC<PlaceCardProps> = ({
  place,
  position = 1,
  intent,
  preference,
  isNearby,
  radiusKm,
}) => {
  const { t, formatNumber, locale, isManual } = useLocale();

  const handleMapsClick = () => {
    try {
      const resolvedPref = preference || (intent === "NOW" ? "time_slot" : undefined);
      if (place.id && intent && resolvedPref) {
        trackMapsClicked(
          Number(place.id),
          (position || 1) as 1 | 2 | 3,
          intent,
          resolvedPref,
          locale,
          isManual ? "manual" : "auto",
          isNearby,
          radiusKm
        );
      }
    } catch {
      // Tracking failure must NEVER block Google Maps navigation
    }
  };

  const hasValidPlaceId = Number.isSafeInteger(Number(place.id)) && Number(place.id) > 0;

  const handleOpenDetail = () => {
    saveNavSource("/", "home");
    const resolvedPref = preference || (intent === "NOW" ? "time_slot" : undefined);
    if (intent && resolvedPref) {
      saveDiscoverySelection(intent, resolvedPref);
      setPendingReturnRestore(true);
      if (intent === "NOW") {
        setPendingNowRestore(true);
      }
    }
    sendGaEvent("place_detail_opened", { place_id: Number(place.id), locale });
  };

  return (
    <article className="laca-bento-card w-full min-w-0 rounded-[22px] flex flex-col p-4 sm:p-5 gap-3.5 break-words [overflow-wrap:anywhere] transition-shadow duration-200 hover:shadow-[0_12px_28px_-12px_rgba(2,132,199,0.2)]">
      <div className="space-y-2.5">
        {/* Top Metadata Pill Row: Category & Distance */}
        {(place.typeLabel || place.distanceKm != null) && (
          <div className="flex flex-wrap items-center justify-between gap-2">
            {place.typeLabel && (
              <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-sky-50 text-sky-800 border border-sky-200/70">
                {place.typeLabel}
              </span>
            )}
            {place.distanceKm != null && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200/80">
                {formatNumber(place.distanceKm, { minimumFractionDigits: 1, maximumFractionDigits: 1 })} km
              </span>
            )}
          </div>
        )}

        {/* Venue Title (never clamped or truncated) */}
        <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 leading-snug tracking-tight">
          {hasValidPlaceId ? (
            <a
              className="inline-flex min-h-[44px] items-center hover:text-sky-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 rounded-lg"
              href={placePath(Number(place.id), locale)}
              onClick={handleOpenDetail}
            >
              {place.name}
            </a>
          ) : (
            place.name
          )}
        </h3>

        {/* Area + Full Address */}
        {(place.area || place.address) && (
          <div className="rounded-xl bg-slate-50/90 border border-slate-200/60 px-3 py-2.5 space-y-1">
            {place.area && (
              <p className="flex items-start gap-1.5 text-xs sm:text-sm font-semibold text-slate-800">
                <MapPin aria-hidden="true" className="w-4 h-4 shrink-0 mt-0.5 text-sky-600" />
                <span>{place.area}</span>
              </p>
            )}
            {place.address && (
              <p className="text-xs sm:text-sm leading-relaxed text-slate-600">
                {place.address}
              </p>
            )}
          </div>
        )}

        {/* Nullable Rating & Review Count (never fabricated when null) */}
        {(place.rating != null || place.reviewCount != null) && (
          <p className="inline-flex flex-wrap items-center gap-x-2 gap-y-1 px-2.5 py-1 rounded-lg bg-amber-50/90 border border-amber-200/70 text-xs sm:text-sm text-amber-950 font-medium">
            <Star aria-hidden="true" className="w-3.5 h-3.5 text-amber-500 fill-amber-400 shrink-0" />
            {place.rating != null && (
              <span>
                {t("card.googleRating")}: {formatNumber(place.rating, { minimumFractionDigits: 1, maximumFractionDigits: 1 })}/5
              </span>
            )}
            {place.reviewCount != null && (
              <span className="text-amber-800">
                ({formatNumber(place.reviewCount)} {t("card.reviews")})
              </span>
            )}
          </p>
        )}

        {/* Feature Tags */}
        {Boolean(place.tags?.length) && (
          <ul aria-label={t("card.tagsAria")} className="flex flex-wrap gap-1.5">
            {place.tags?.map((tag, index) => (
              <li
                key={`${tag}-${index}`}
                className="max-w-full rounded-full bg-slate-100 border border-slate-200/70 px-2.5 py-0.5 text-xs font-medium leading-relaxed text-slate-700"
              >
                {tag}
              </li>
            ))}
          </ul>
        )}

        {place.description && (
          <p className="text-sm leading-relaxed text-slate-600">{place.description}</p>
        )}
      </div>

      {/* Action Buttons: >=44px touch targets */}
      <div className="mt-auto flex flex-col gap-2 w-full pt-1.5">
        {place.googleMapsUrl && (
          <a
            href={place.googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={handleMapsClick}
            className="w-full min-h-[44px] rounded-xl px-3.5 py-2.5 bg-gradient-to-r from-sky-500 to-sky-600 hover:from-sky-600 hover:to-sky-700 active:scale-[0.99] text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-sm focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 transition-all"
          >
            <Navigation aria-hidden="true" className="w-4 h-4 shrink-0" />
            <span>{t("action.maps")}</span>
          </a>
        )}
        {hasValidPlaceId && (
          <a
            href={placePath(Number(place.id), locale)}
            onClick={handleOpenDetail}
            className="w-full min-h-[44px] rounded-xl px-3.5 py-2.5 bg-sky-50/80 hover:bg-sky-100 active:bg-sky-200 text-sky-800 border border-sky-200/90 font-semibold text-sm flex items-center justify-center gap-2 focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 transition-colors"
          >
            <Info aria-hidden="true" className="w-4 h-4 shrink-0" />
            <span>{t("action.viewDetails")}</span>
          </a>
        )}
      </div>
    </article>
  );
};
