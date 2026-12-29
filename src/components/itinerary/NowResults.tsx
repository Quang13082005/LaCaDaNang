"use client";

import React, { useEffect, useState, useRef } from "react";
import { Navigation, Compass, RotateCcw, ShieldCheck } from "lucide-react";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { NOW_SLOTS, NOW_TIME_ZONE, type NowData } from "@/lib/now/contract";
import { requestLocation, type LocationFailure } from "@/lib/geo/request-location";
import type { Coordinates } from "@/lib/geo/distance";
import {
  consumePendingNowRestore,
  getValidNowItinerarySnapshot,
  saveNowItinerarySnapshot,
} from "@/lib/navigation/nav-state";
import { SkeletonCard } from "@/components/shared/SkeletonCard";
import { ItineraryTimeline } from "./ItineraryTimeline";

export function NowResults({ onResetPreference }: { onResetPreference: () => void }) {
  const { locale, t } = useLocale();

  const [restoredSnapshot] = useState<NowData | null>(() => {
    if (consumePendingNowRestore()) {
      return getValidNowItinerarySnapshot();
    }
    return null;
  });

  const [mode, setMode] = useState<"choose" | "nearby" | "citywide">(() => {
    if (restoredSnapshot?.meta?.mode === "nearby" || restoredSnapshot?.meta?.mode === "citywide") {
      return restoredSnapshot.meta.mode;
    }
    return "choose";
  });
  const [origin, setOrigin] = useState<Coordinates | null>(null);
  const [gps, setGps] = useState<"idle" | "requesting" | LocationFailure>("idle");
  const cancelGps = useRef<() => void>(() => {});
  useEffect(() => () => cancelGps.current(), []);

  const locate = () => {
    cancelGps.current();
    setGps("requesting");
    cancelGps.current = requestLocation(
      (point) => {
        setOrigin(point);
        setGps("idle");
        setMode("nearby");
      },
      (reason) => setGps(reason)
    );
  };
  const citywide = () => {
    cancelGps.current();
    setGps("idle");
    setOrigin(null);
    setMode("citywide");
  };

  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<{ locale: string; status: "loading" | "success" | "error"; data?: NowData }>(() => {
    if (restoredSnapshot) {
      return { locale: restoredSnapshot.locale, status: "success", data: restoredSnapshot };
    }
    return { locale, status: "loading" };
  });

  const skipInitialFetchRef = useRef(restoredSnapshot !== null);

  useEffect(() => {
    if (mode === "choose") return;
    if (skipInitialFetchRef.current) {
      skipInitialFetchRef.current = false;
      return;
    }
    if (mode === "nearby" && !origin) {
      setMode("citywide");
      return;
    }
    let active = true;
    const controller = new AbortController();
    setState((prev) => ({ locale, status: prev.data ? "success" : "loading", data: prev.data }));
    const timeout = window.setTimeout(() => controller.abort(), 15000);
    void (async () => {
      try {
        const params = new URLSearchParams({ locale });
        if (mode === "nearby" && origin) {
          params.set("lat", String(origin.latitude));
          params.set("lng", String(origin.longitude));
        }
        const response = await fetch(`/api/now?${params}`, { cache: "no-store", signal: controller.signal });
        if (!response.ok) throw new Error("Unavailable");
        const body: { ok: boolean; data: NowData } = await response.json();
        const d = body.data;
        if (
          !body.ok ||
          d.locale !== locale ||
          d.timeZone !== NOW_TIME_ZONE ||
          !NOW_SLOTS.includes(d.slot) ||
          (mode === "nearby" && (d.meta.mode !== "nearby" || ![1, 3, 5].includes(d.meta.radiusKm ?? 0))) ||
          d.meta.source !== "neon-postgres" ||
          d.meta.openingHoursVerified !== false ||
          !Array.isArray(d.places) ||
          d.count !== d.places.length ||
          d.count > 3 ||
          new Set(d.places.map((p) => p.id)).size !== d.count
        ) {
          throw new Error("Invalid response");
        }
        if (active) {
          setState({ locale, status: "success", data: d });
          saveNowItinerarySnapshot(d);
        }
      } catch {
        if (active) setState({ locale, status: "error" });
      } finally {
        window.clearTimeout(timeout);
      }
    })();
    return () => {
      active = false;
      controller.abort();
      window.clearTimeout(timeout);
    };
  }, [locale, attempt, mode, origin]);

  const status = state.locale === locale ? state.status : state.data ? "success" : "loading";

  if (mode === "choose") {
    return (
      <div className="pb-44 pt-6 min-h-[320px] max-w-xl mx-auto">
        <div className="laca-bento-card rounded-[24px] p-5 sm:p-6 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 border border-amber-200/80 text-amber-900 text-xs font-bold">
            <Compass className="w-4 h-4 text-amber-600 shrink-0" aria-hidden="true" />
            <span>{t("intent.now.badge")}</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            {t("intent.now")}
          </h2>
          <p
            role="status"
            className={`text-sm leading-relaxed rounded-2xl p-3.5 border ${
              gps === "idle" || gps === "requesting"
                ? "bg-sky-50/70 border-sky-200/70 text-slate-700"
                : "bg-amber-50 border-amber-200/90 text-amber-950"
            }`}
          >
            {gps === "idle"
              ? t("now.locationPrompt")
              : gps === "requesting"
              ? t("action.locating")
              : t(`now.gps.${gps}`)}
          </p>
          <p className="flex items-start gap-2 text-xs text-slate-500 leading-relaxed">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{t("now.privacyNote")}</span>
          </p>
        </div>

        <nav
          aria-label={t("action.navAria")}
          className="laca-glass-bar fixed bottom-0 inset-x-0 border-t border-white/75 p-4 pb-[calc(1rem+env(safe-area-inset-bottom,0px))] z-40"
        >
          <div className="max-w-lg mx-auto grid gap-2">
            <button
              disabled={gps === "requesting"}
              onClick={locate}
              className="min-h-[44px] rounded-full bg-gradient-to-r from-sky-500 to-sky-600 hover:from-sky-600 hover:to-sky-700 disabled:opacity-70 text-white px-4 py-3 font-semibold flex items-center justify-center gap-2 shadow-sm cursor-pointer transition-all"
            >
              <Navigation className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t(gps === "idle" ? "now.allowLocation" : "action.retry")}</span>
            </button>
            <button
              onClick={citywide}
              className="min-h-[44px] rounded-full bg-sky-50 hover:bg-sky-100 text-sky-900 border border-sky-200/80 px-4 py-2.5 font-semibold cursor-pointer transition-colors"
            >
              {t("now.showCitywide")}
            </button>
            <button
              onClick={onResetPreference}
              className="min-h-[44px] rounded-full bg-white/90 hover:bg-slate-100 text-slate-700 border border-slate-200 px-4 py-2 font-medium flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{t("action.changeSelection")}</span>
            </button>
          </div>
        </nav>
      </div>
    );
  }

  return (
    <div className="pb-32">
      {status === "success" && state.data ? (
        <ItineraryTimeline itinerary={state.data} />
      ) : (
        <div
          className="min-h-[320px] pt-6 max-w-2xl mx-auto space-y-4"
          role={status === "error" ? "alert" : "status"}
        >
          <div className="laca-bento-card rounded-[22px] p-5 space-y-2">
            <h2 className="text-xl font-extrabold text-slate-900">{t("intent.now")}</h2>
            <p className="text-sm text-slate-600">
              {t(status === "error" ? "results.error.title" : "results.loading")}
            </p>
          </div>
          {status !== "error" && (
            <div className="space-y-4">
              <SkeletonCard />
              <SkeletonCard />
            </div>
          )}
        </div>
      )}

      <nav
        aria-label={t("action.navAria")}
        className="laca-glass-bar fixed bottom-0 inset-x-0 z-40 border-t border-white/75 px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))]"
      >
        <div className="max-w-2xl mx-auto flex flex-wrap gap-2.5">
          {mode === "nearby" && (
            <button
              onClick={citywide}
              className="min-h-[44px] w-full rounded-full bg-sky-50 hover:bg-sky-100 text-sky-900 border border-sky-200 px-4 py-2 font-semibold cursor-pointer transition-colors"
            >
              {t("now.showCitywide")}
            </button>
          )}
          <button
            onClick={onResetPreference}
            className="min-h-[44px] flex-1 rounded-full bg-white/90 hover:bg-slate-100 text-slate-700 border border-slate-200 px-4 py-2 font-semibold cursor-pointer transition-colors"
          >
            {t("action.changeSelection")}
          </button>
          {status === "error" && (
            <button
              onClick={() => setAttempt((v) => v + 1)}
              className="min-h-[44px] flex-1 rounded-full bg-gradient-to-r from-sky-500 to-sky-600 text-white px-4 py-2 font-semibold cursor-pointer shadow-sm"
            >
              {t("action.retry")}
            </button>
          )}
        </div>
      </nav>
    </div>
  );
}
