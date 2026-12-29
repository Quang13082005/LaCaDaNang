"use client";

import React, { useEffect, useRef } from "react";
import { X, Utensils, Compass, Bed, Zap } from "lucide-react";
import { MoodChip } from "@/components/shared/MoodChip";
import { useLocale } from "@/components/i18n/LocaleProvider";
import type { MessageKey } from "@/lib/i18n/messages";
import { PREFERENCES_BY_INTENT } from "@/data/discovery-ui";

const INTENT_THEMES = {
  NOW: {
    icon: Zap,
    badgeBg: "bg-amber-100 text-amber-700 ring-1 ring-amber-200",
  },
  EAT: {
    icon: Utensils,
    badgeBg: "bg-orange-100 text-orange-600 ring-1 ring-orange-200",
  },
  GO: {
    icon: Compass,
    badgeBg: "bg-sky-100 text-sky-600 ring-1 ring-sky-200",
  },
  STAY: {
    icon: Bed,
    badgeBg: "bg-violet-100 text-violet-600 ring-1 ring-violet-200",
  },
} as const;

export interface PreferenceBottomSheetProps {
  intentId: "EAT" | "GO" | "NOW" | "STAY";
  isOpen: boolean;
  onClose: () => void;
  selectedPreferenceId: string | null;
  onSelectPreference: (preferenceId: string) => void;
}

export const PreferenceBottomSheet: React.FC<PreferenceBottomSheetProps> = ({
  intentId,
  isOpen,
  onClose,
  selectedPreferenceId,
  onSelectPreference,
}) => {
  const { t } = useLocale();
  const sheetRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  // Focus close button upon open
  useEffect(() => {
    if (isOpen) {
      closeBtnRef.current?.focus();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const chips = PREFERENCES_BY_INTENT[intentId] || [];
  const theme = INTENT_THEMES[intentId];
  const Icon = theme.icon;

  const intentLabelKey = `intent.${intentId.toLowerCase()}` as MessageKey;
  const intentLabel = t(intentLabelKey);
  const prompt =
    intentId === "NOW"
      ? t("preference.companionPrompt")
      : t("preference.prompt");

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-950/45 backdrop-blur-xs transition-opacity duration-200"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Liquid Glass Sheet Container in thumb zone */}
      <div
        ref={sheetRef}
        role="dialog"
        aria-modal="true"
        id="preference-panel-active"
        aria-labelledby="preference-sheet-title"
        className="laca-glass-bar relative z-10 w-full max-w-lg mx-auto rounded-t-[28px] border-t border-white/80 p-4 sm:p-5 pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] space-y-4 animate-in slide-in-from-bottom duration-200"
      >
        {/* Header Row */}
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-200/70">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${theme.badgeBg}`}
            >
              <Icon className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h3
                id="preference-sheet-title"
                className="text-base sm:text-lg font-extrabold text-slate-900 tracking-tight leading-tight truncate"
              >
                {intentLabel} · {t("preference.sheetTitle")}
              </h3>
              <p className="text-xs text-slate-600 font-medium truncate mt-0.5">
                {prompt}
              </p>
            </div>
          </div>

          {/* Close button with >=44px touch target */}
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label={t("preference.close")}
            className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center text-slate-600 hover:text-slate-900 bg-white/90 hover:bg-slate-100 border border-slate-200/80 transition-colors duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 shadow-2xs"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Chips Grid: 2 columns on mobile, 3 on larger screens */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3 pt-0.5">
          {chips.map((chip) => {
            const labelKey = `pref.${chip.id}` as MessageKey;
            const translated = t(labelKey);
            const displayLabel = translated !== labelKey ? translated : chip.label;

            return (
              <MoodChip
                key={chip.id}
                id={chip.id}
                label={displayLabel}
                emoji={chip.emoji}
                isSelected={selectedPreferenceId === chip.id}
                onClick={() => onSelectPreference(chip.id)}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
};
