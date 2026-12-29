import React from "react";
import { RentalSuggestion } from "@/components/rental/RentalSuggestion";
import { PlaceCard } from "@/components/results/PlaceCard";
import { EmptyState } from "@/components/shared/EmptyState";
import { SkeletonCard } from "@/components/shared/SkeletonCard";
import { BottomActionBar } from "@/components/results/BottomActionBar";
import { useLocale } from "@/components/i18n/LocaleProvider";
import type { PlaceCardModel } from "@/lib/data/place-card-model";

export type GeolocationUiState =
  | "idle"
  | "requesting"
  | "granted"
  | "denied"
  | "unavailable"
  | "timeout"
  | "inaccurate";

interface ResultListProps {
  places: PlaceCardModel[];
  status?: "idle" | "loading" | "success" | "empty" | "error";
  onRetry?: () => void;
  intent?: "NOW" | "EAT" | "GO" | "STAY";
  preference?: string;
  intentLabel?: string;
  preferenceLabel?: string;
  onResetPreference: () => void;
  nearbyStatus?: GeolocationUiState;
  onToggleNearby?: () => void;
  onRetryNearby?: () => void;
  onResetNearby?: () => void;
  onGeneralNearby?: () => void;
  radiusKm?: 1 | 3 | 5;
}

export const ResultList: React.FC<ResultListProps> = ({
  places,
  intent,
  preference,
  intentLabel,
  preferenceLabel,
  onResetPreference,
  status = places.length ? "success" : "empty",
  onRetry,
  nearbyStatus = "idle",
  onToggleNearby,
  onRetryNearby,
  onResetNearby,
  onGeneralNearby,
  radiusKm,
}) => {
  const { t } = useLocale();
  const pending = status === "idle" || status === "loading";
  const contextTitle = intentLabel && preferenceLabel
    ? `${intentLabel} · ${preferenceLabel}`
    : preferenceLabel || t("results.title");

  const isNearbyActive = nearbyStatus === "granted";

  return (
    <section
      className="w-full space-y-4 pt-5 pb-[calc(7.5rem+env(safe-area-inset-bottom,0px))]"
      aria-label={t("results.region")}
    >
      {/* Result Section Header / Context Row (must contain zero buttons per one-hand-ux tests) */}
      <div className="pb-3 border-b border-slate-200/80 px-1">
        <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight">
          {contextTitle}
        </h2>
        {/* Truthful Count Information */}
        {status === "empty" && !isNearbyActive && (
          <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
            {t("results.zero")}
          </p>
        )}
        {status === "empty" && isNearbyActive && (
          <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
            {t("results.nearbyZero")}
          </p>
        )}
        {status === "success" && (
          <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
            {isNearbyActive
              ? t("results.nearbyCount", { count: places.length, radiusKm: radiusKm || 5 })
              : t("results.count", { count: places.length })}
          </p>
        )}
      </div>

      {/* Geolocation Warning & Fallback Notices */}
      {nearbyStatus === "inaccurate" && (
        <div
          role="status"
          className="rounded-2xl bg-amber-50 border border-amber-200/90 p-3.5 text-xs sm:text-sm text-amber-900 flex items-center justify-between gap-2"
        >
          <p className="leading-relaxed">{t("gps.warning.inaccurate")}</p>
        </div>
      )}

      {nearbyStatus === "denied" && (
        <div
          role="status"
          className="rounded-2xl bg-slate-100 border border-slate-200/90 p-3.5 text-xs sm:text-sm text-slate-700 flex items-center justify-between gap-2"
        >
          <p className="leading-relaxed">{t("gps.warning.denied")}</p>
        </div>
      )}

      {nearbyStatus === "timeout" && (
        <div
          role="status"
          className="rounded-2xl bg-slate-100 border border-slate-200/90 p-3.5 text-xs sm:text-sm text-slate-700 flex items-center justify-between gap-2"
        >
          <p className="leading-relaxed">{t("gps.warning.timeout")}</p>
        </div>
      )}

      {nearbyStatus === "unavailable" && (
        <div
          role="status"
          className="rounded-2xl bg-slate-100 border border-slate-200/90 p-3.5 text-xs sm:text-sm text-slate-700 flex items-center justify-between gap-2"
        >
          <p className="leading-relaxed">{t("gps.warning.unavailable")}</p>
        </div>
      )}

      {/* Cards, Skeleton Loading, or Empty/Error States */}
      <div className="min-h-[320px]" aria-busy={pending}>
        {pending ? (
          <div role="status" className="space-y-4">
            <p className="text-sm font-medium text-slate-600 px-1">{t("results.loading")}</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </div>
          </div>
        ) : status === "error" ? (
          <div role="alert" className="laca-bento-card rounded-[22px] p-6 space-y-2 text-center">
            <h3 className="font-bold text-slate-900">{t("results.error.title")}</h3>
            <p className="text-sm text-slate-600">{t("results.error.message")}</p>
          </div>
        ) : status === "empty" ? (
          isNearbyActive ? (
            <div
              role="status"
              className="laca-bento-card rounded-[22px] p-6 sm:p-8 text-center space-y-2"
            >
              <h3 className="font-bold text-slate-900 text-base">
                {t("nearby.empty.title")}
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
                {t("nearby.empty.message")}
              </p>
            </div>
          ) : (
            <EmptyState />
          )
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
            {places.map((place, index) => (
              <PlaceCard
                key={place.id}
                place={place}
                position={(index + 1) as 1 | 2 | 3}
                intent={intent}
                preference={preference}
                isNearby={isNearbyActive}
                radiusKm={radiusKm}
              />
            ))}
          </div>
        )}
      </div>

      {/* Rental Promotion: Shown at the bottom of discovery intents when places are present */}
      {status === "success" && places.length > 0 && <RentalSuggestion />}
      <BottomActionBar
        status={status}
        nearbyStatus={nearbyStatus}
        onToggleNearby={onToggleNearby}
        onRetryNearby={onRetryNearby}
        onResetNearby={onResetNearby}
        onGeneralNearby={onGeneralNearby}
        onResetPreference={onResetPreference}
        onRetryDiscovery={onRetry}
      />
    </section>
  );
};
