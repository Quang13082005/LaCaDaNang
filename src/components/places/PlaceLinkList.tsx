"use client";

import type { DiscoveryLocale } from "@/lib/data/discovery-contract";
import type { PlaceLink } from "@/lib/data/place-browse";
import { placePath } from "@/lib/seo/site";
import { saveNavSource } from "@/lib/navigation/nav-state";

// Plain anchors on purpose: next/link would prefetch every visible dynamic page of a long directory.
// Full name and address are rendered without clamping so same-name branches stay distinguishable.
export function PlaceLinkList({
  places,
  locale,
  currentPath,
  navType = "place",
}: {
  places: PlaceLink[];
  locale: DiscoveryLocale;
  currentPath?: string;
  navType?: "place" | "browse";
}) {
  return (
    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
      {places.map((p) => {
        const where = [
          p.address,
          p.areaName && !p.address.includes(p.areaName) ? p.areaName : "",
        ]
          .filter(Boolean)
          .join(" · ");
        return (
          <li key={p.id}>
            <a
              href={placePath(p.id, locale)}
              onClick={() => {
                if (currentPath) {
                  saveNavSource(currentPath, navType);
                }
              }}
              className="group block h-full min-h-[44px] rounded-2xl bg-white hover:bg-sky-50/60 border border-slate-200/80 hover:border-sky-300 px-3.5 py-3 shadow-2xs transition-colors"
            >
              <span className="block font-bold text-sm sm:text-[15px] text-sky-800 group-hover:text-sky-700 leading-snug">
                {p.name}
              </span>
              {where && (
                <span className="block text-xs sm:text-[13px] text-slate-600 mt-1 leading-relaxed">
                  {where}
                </span>
              )}
            </a>
          </li>
        );
      })}
    </ul>
  );
}
