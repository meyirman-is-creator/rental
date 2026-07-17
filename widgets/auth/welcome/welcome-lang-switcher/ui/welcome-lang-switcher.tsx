"use client";

import { Globe, ChevronRight, Check, RotateCcw } from "lucide-react";
import { useTranslations } from "next-intl";
import { locales, type Locale } from "@/i18n/config";
import {
  LOCALE_LABELS,
  hasManualLocaleChoice,
  resetLocaleToAuto,
} from "@/shared/lib/locale";
import styles from "./welcome-lang-switcher.module.scss";

const LOCALE_FLAGS: Record<Locale, string> = {
  ru: "RU",
  kz: "KZ",
  en: "EN",
  zh: "ZH",
};

interface WelcomeLangSwitcherProps {
  currentLocale: Locale;
  langOpen: boolean;
  onToggle: () => void;
  onClose: () => void;
  onLocaleChange: (locale: Locale) => void;
  languageAriaLabel: string;
}

export function WelcomeLangSwitcher({
  currentLocale,
  langOpen,
  onToggle,
  onClose,
  onLocaleChange,
  languageAriaLabel,
}: WelcomeLangSwitcherProps) {
  const tActions = useTranslations("common.actions");
  const isManual = hasManualLocaleChoice();
  return (
    <div className={styles.langWrap}>
      <button
        type="button"
        className={styles.langToggle}
        onClick={onToggle}
        aria-expanded={langOpen}
        aria-haspopup="listbox"
        aria-label={languageAriaLabel}
      >
        <Globe size={20} aria-hidden />
        <span>{LOCALE_FLAGS[currentLocale]}</span>
        <ChevronRight
          size={18}
          className={`${styles.langChevron} ${langOpen ? styles.langChevronOpen : ""}`}
          aria-hidden
        />
      </button>
      {langOpen && (
        <>
          <div className={styles.langBackdrop} onClick={onClose} aria-hidden />
          <div className={styles.langDropdown} role="listbox">
            {locales.map((loc) => (
              <button
                key={loc}
                type="button"
                role="option"
                aria-selected={loc === currentLocale}
                className={`${styles.langOption} ${loc === currentLocale ? styles.langOptionActive : ""}`}
                onClick={() => onLocaleChange(loc)}
              >
                <span className={styles.langFlag}>{LOCALE_FLAGS[loc]}</span>
                <span className={styles.langLabel}>{LOCALE_LABELS[loc]}</span>
                {loc === currentLocale && (
                  <Check size={18} className={styles.langCheck} aria-hidden />
                )}
              </button>
            ))}
            {isManual && (
              <>
                <div className={styles.langDivider} aria-hidden />
                <button
                  type="button"
                  className={styles.langResetOption}
                  onClick={resetLocaleToAuto}
                >
                  <span className={styles.langFlag}>
                    <RotateCcw size={14} strokeWidth={2} aria-hidden />
                  </span>
                  <span className={styles.langLabel}>
                    {tActions("resetLanguage")}
                  </span>
                </button>
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
}
