"use client";

import React from "react";
import { ArrowUpRight, Utensils, Compass, Bed, Zap } from "lucide-react";
import { useLocale } from "@/components/i18n/LocaleProvider";
import type { MessageKey } from "@/lib/i18n/messages";
import type { IntentConfig } from "@/data/discovery-ui";

interface IntentTheme {
  icon: React.ElementType;
  iconBg: string;
  iconColor: string;
  badgeClass: string;
  cardBg: string;
  cardBorder: string;
  chevronBg: string;
  chevronColor: string;
  renderAccent: () => React.ReactNode;
}

const INTENT_THEMES: Record<"NOW" | "EAT" | "GO" | "STAY", IntentTheme> = {
  NOW: {
    icon: Zap,
    iconBg: "bg-amber-100 ring-1 ring-amber-300/70 shadow-xs",
    iconColor: "text-amber-600 fill-amber-500",
    badgeClass: "bg-amber-100/80 text-amber-900 border-amber-200/80",
    cardBg: "bg-gradient-to-br from-[#FFFDF2] via-[#FFFBEB] to-[#FEF3C7]/60",
    cardBorder: "border-amber-200/90 hover:border-amber-400",
    chevronBg: "bg-white/90 text-amber-700 border border-amber-200/70 group-hover:bg-amber-500 group-hover:text-white group-hover:border-amber-500",
    chevronColor: "",
    renderAccent: () => (
      <svg
        className="absolute bottom-0 right-0 w-24 h-14 pointer-events-none text-amber-400/25"
        viewBox="0 0 100 60"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M0,45 Q30,30 60,48 T100,35 L100,60 L0,60 Z" />
        <circle cx="78" cy="22" r="8" fill="currentColor" opacity="0.6" />
      </svg>
    ),
  },
  EAT: {
    icon: Utensils,
    iconBg: "bg-orange-100 ring-1 ring-orange-300/70 shadow-xs",
    iconColor: "text-orange-600",
    badgeClass: "bg-orange-100/80 text-orange-900 border-orange-200/80",
    cardBg: "bg-gradient-to-br from-[#FFF9F6] via-[#FFF2ED] to-[#FFEDD5]/60",
    cardBorder: "border-orange-200/90 hover:border-orange-400",
    chevronBg: "bg-white/90 text-orange-700 border border-orange-200/70 group-hover:bg-orange-500 group-hover:text-white group-hover:border-orange-500",
    chevronColor: "",
    renderAccent: () => (
      <svg
        className="absolute bottom-0 right-0 w-24 h-14 pointer-events-none text-orange-400/25"
        viewBox="0 0 100 60"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M0,50 Q40,32 75,45 T100,40 L100,60 L0,60 Z" />
        <path
          d="M62,48 C62,54 84,54 84,48 L86,44 L60,44 Z"
          fill="currentColor"
          opacity="0.8"
        />
        <path
          d="M68,40 Q71,36 68,32 M78,40 Q81,36 78,32"
          stroke="currentColor"
          strokeWidth="1.5"
          fill="none"
          opacity="0.7"
        />
      </svg>
    ),
  },
  GO: {
    icon: Compass,
    iconBg: "bg-sky-100 ring-1 ring-sky-300/70 shadow-xs",
    iconColor: "text-sky-600",
    badgeClass: "bg-sky-100/80 text-sky-900 border-sky-200/80",
    cardBg: "bg-gradient-to-br from-[#F7FBFF] via-[#EDF6FF] to-[#E0F2FE]/65",
    cardBorder: "border-sky-200/90 hover:border-sky-400",
    chevronBg: "bg-white/90 text-sky-700 border border-sky-200/70 group-hover:bg-sky-500 group-hover:text-white group-hover:border-sky-500",
    chevronColor: "",
    renderAccent: () => (
      <svg
        className="absolute bottom-0 right-0 w-24 h-14 pointer-events-none text-sky-400/25"
        viewBox="0 0 100 60"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M0,52 Q35,38 70,48 T100,38 L100,60 L0,60 Z" />
        <path
          d="M58,54 Q72,40 86,54"
          stroke="currentColor"
          strokeWidth="2.5"
          fill="none"
          opacity="0.8"
        />
        <circle cx="82" cy="38" r="3.5" fill="currentColor" opacity="0.9" />
      </svg>
    ),
  },
  STAY: {
    icon: Bed,
    iconBg: "bg-violet-100 ring-1 ring-violet-300/70 shadow-xs",
    iconColor: "text-violet-600",
    badgeClass: "bg-violet-100/80 text-violet-900 border-violet-200/80",
    cardBg: "bg-gradient-to-br from-[#FBF9FF] via-[#F5F0FF] to-[#EDE9FE]/60",
    cardBorder: "border-violet-200/90 hover:border-violet-400",
    chevronBg: "bg-white/90 text-violet-700 border border-violet-200/70 group-hover:bg-violet-600 group-hover:text-white group-hover:border-violet-600",
    chevronColor: "",
    renderAccent: () => (
      <svg
        className="absolute bottom-0 right-0 w-24 h-14 pointer-events-none text-violet-400/25"
        viewBox="0 0 100 60"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M0,52 Q40,36 80,48 T100,42 L100,60 L0,60 Z" />
        <rect x="70" y="36" width="10" height="20" rx="1.5" fill="currentColor" opacity="0.6" />
        <rect x="83" y="42" width="8" height="14" rx="1.5" fill="currentColor" opacity="0.5" />
      </svg>
    ),
  },
};

export interface IntentCardProps {
  intent: IntentConfig;
  isSelected: boolean;
  onClick: () => void;
}

export const IntentCard: React.FC<IntentCardProps> = ({
  intent,
  isSelected,
  onClick,
}) => {
  const { t } = useLocale();
  const theme = INTENT_THEMES[intent.id];
  const Icon = theme.icon;

  const lowerId = intent.id.toLowerCase();
  const labelKey = `intent.${lowerId}` as MessageKey;
  const helperKey = `intent.${lowerId}.helper` as MessageKey;
  const badgeKey = `intent.${lowerId}.badge` as MessageKey;

  const localizedLabel = t(labelKey);
  const localizedSublabel = t(helperKey);
  const localizedBadge = t(badgeKey);

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={isSelected}
      className={`group relative w-full text-left rounded-[22px] min-h-[144px] sm:min-h-[158px] p-3.5 sm:p-4.5 transition-all duration-200 cursor-pointer select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 overflow-hidden flex flex-col justify-between ${
        theme.cardBg
      } border ${theme.cardBorder} ${
        isSelected
          ? "ring-2 ring-sky-500 border-sky-500 shadow-[0_10px_24px_-8px_rgba(14,165,233,0.35)] -translate-y-0.5"
          : "shadow-[0_2px_10px_-4px_rgba(15,23,42,0.08)] hover:shadow-[0_10px_24px_-10px_rgba(15,23,42,0.16)] hover:-translate-y-0.5 active:scale-[0.985]"
      }`}
    >
      {/* Decorative Coastal Bento Vector Accent */}
      {theme.renderAccent()}

      {/* Top Row: Icon Medallion + Editorial Category Pill / Action Arrow */}
      <div className="relative z-10 flex items-start justify-between gap-2 w-full">
        <div className="flex flex-col items-start gap-2">
          <div
            className={`w-10 h-10 sm:w-11 sm:h-11 rounded-2xl flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105 ${theme.iconBg}`}
          >
            <Icon className={`w-5 h-5 ${theme.iconColor}`} aria-hidden="true" />
          </div>
          <span
            className={`hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold border ${theme.badgeClass}`}
          >
            {localizedBadge}
          </span>
        </div>

        <div
          className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center shrink-0 transition-all duration-200 shadow-2xs ${theme.chevronBg}`}
        >
          <ArrowUpRight
            className={`w-4 h-4 stroke-[2.25] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${theme.chevronColor}`}
            aria-hidden="true"
          />
        </div>
      </div>

      {/* Bottom Content: Title & Helper Subtitle (no arbitrary clamping) */}
      <div className="relative z-10 pt-3">
        <h2 className="text-[15px] sm:text-lg font-extrabold tracking-tight text-slate-900 leading-snug break-words">
          {localizedLabel}
        </h2>
        <p className="text-xs text-slate-600 font-medium leading-snug mt-0.5 break-words">
          {localizedSublabel}
        </p>
      </div>
    </button>
  );
};
