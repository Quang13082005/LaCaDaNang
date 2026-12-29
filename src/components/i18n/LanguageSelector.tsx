"use client";

import React, { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { Globe, X, Check } from "lucide-react";
import { useLocale } from "./LocaleProvider";
import { trackLanguageChanged } from "@/lib/analytics/client";
import { resolveLocale, type SupportedLocale } from "@/lib/i18n/locales";

interface LanguageOption {
  id: SupportedLocale | "auto";
  nativeName: string;
}

const OPTIONS: LanguageOption[] = [
  { id: "vi", nativeName: "Tiếng Việt" },
  { id: "en", nativeName: "English" },
  { id: "ko", nativeName: "한국어" },
  { id: "ru", nativeName: "Русский" },
  { id: "zh", nativeName: "简体中文" },
  { id: "auto", nativeName: "Theo thiết bị / Auto" },
];

export const LanguageSelector: React.FC<{ className?: string }> = ({
  className = "",
}) => {
  const { locale, isManual, setLocale, setAuto, t } = useLocale();
  const [isOpen, setIsOpen] = useState(false);
  const sheetRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  const currentDisplayName =
    locale === "vi"
      ? "Tiếng Việt"
      : locale === "en"
      ? "English"
      : locale === "ko"
      ? "한국어"
      : locale === "ru"
      ? "Русский"
      : "简体中文";

  const handleSelect = (id: SupportedLocale | "auto") => {
    let nextLocale: SupportedLocale;
    let nextMode: "auto" | "manual";

    if (id === "auto") {
      setAuto();
      nextMode = "auto";
      const languages =
        typeof navigator !== "undefined" && Array.isArray(navigator.languages)
          ? navigator.languages
          : [];
      const language =
        typeof navigator !== "undefined" ? navigator.language : undefined;
      nextLocale = resolveLocale({ manual: null, languages, language });
    } else {
      setLocale(id);
      nextMode = "manual";
      nextLocale = id;
    }

    try {
      trackLanguageChanged(nextLocale, nextMode);
    } catch {
      // non-blocking
    }

    setIsOpen(false);
    triggerRef.current?.focus();
  };

  return (
    <div className={`relative ${className}`}>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setIsOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-label={`${t("language.label")}: ${currentDisplayName}`}
        className="min-h-[44px] min-w-[44px] px-3.5 py-2 rounded-full border border-slate-200/90 bg-white/95 hover:bg-sky-50/70 hover:border-sky-300 active:bg-slate-100 text-slate-700 font-semibold text-xs transition-colors flex items-center justify-center gap-2 shadow-2xs focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 cursor-pointer select-none"
      >
        <Globe className="w-4 h-4 text-sky-600 shrink-0" aria-hidden="true" />
        <span className="font-semibold text-slate-800">{currentDisplayName}</span>
      </button>

      {isOpen && typeof document !== "undefined" && createPortal(
        <div className="fixed inset-0 z-50 flex flex-col justify-end sm:justify-center sm:p-4">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm transition-opacity"
            onClick={() => setIsOpen(false)}
            aria-hidden="true"
          />

          <div
            ref={sheetRef}
            role="dialog"
            aria-modal="true"
            aria-label={t("language.selectTitle")}
            className="relative z-10 w-full max-w-lg mx-auto rounded-t-[28px] sm:rounded-[28px] p-5 bg-white shadow-2xl border border-slate-200/90 pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] sm:pb-5 animate-in slide-in-from-bottom duration-200"
          >
            <div className="flex items-center justify-between pb-3 mb-2 border-b border-slate-200/70">
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-sky-600 shrink-0" aria-hidden="true" />
                <h3 className="font-bold text-slate-900 text-sm sm:text-base">
                  {t("language.selectTitle")}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label={t("language.close")}
                className="w-11 h-11 min-h-[44px] min-w-[44px] rounded-full flex items-center justify-center text-slate-500 hover:text-slate-800 bg-white/90 hover:bg-slate-100 border border-slate-200/70 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1.5 py-1" role="radiogroup">
              {OPTIONS.map((opt) => {
                const isSelected =
                  opt.id === "auto" ? !isManual : isManual && locale === opt.id;

                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => handleSelect(opt.id)}
                    className={`w-full min-h-[48px] px-4 py-3 rounded-2xl flex items-center justify-between transition-all cursor-pointer select-none text-left ${
                      isSelected
                        ? "bg-sky-50/95 text-sky-900 font-bold border border-sky-300 shadow-2xs"
                        : "bg-white/90 hover:bg-white text-slate-700 font-medium border border-slate-200/60"
                    }`}
                  >
                    <div className="flex flex-col">
                      <span className="text-sm">{opt.nativeName}</span>
                      {opt.id === "auto" && (
                        <span className="text-xs text-slate-500 font-normal">
                          {t("language.autoDesc")}
                        </span>
                      )}
                    </div>
                    {isSelected && (
                      <Check
                        className="w-4 h-4 text-sky-600 shrink-0"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};
