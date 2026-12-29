import React from "react";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { PlaceCard } from "@/components/results/PlaceCard";
import { discoveryToCard } from "@/lib/data/place-card-model";
import type { DiscoveryPlace } from "@/lib/data/discovery-contract";

export function ItineraryStop({
  stop,
  index,
  isLast,
}: {
  stop: DiscoveryPlace;
  index: number;
  isLast: boolean;
}) {
  const { t } = useLocale();
  return (
    <div className="relative flex items-start gap-3 pb-6">
      {!isLast && (
        <div
          aria-hidden="true"
          className="absolute left-4 top-9 bottom-0 w-0.5 bg-gradient-to-b from-sky-400 to-sky-100"
        />
      )}
      <span className="relative shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-sky-500 to-sky-600 text-white text-sm font-bold flex items-center justify-center shadow-sm ring-4 ring-sky-50">
        {index + 1}
      </span>
      <div className="min-w-0 flex-1">
        <p className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-sky-50 text-sky-800 border border-sky-200/70 mb-2.5">
          {t(`now.section.${stop.section}`)}
        </p>
        <PlaceCard
          place={discoveryToCard(stop)}
          intent="NOW"
          preference="time_slot"
          position={(Math.min(Math.max(index + 1, 1), 3)) as 1 | 2 | 3}
        />
      </div>
    </div>
  );
}
