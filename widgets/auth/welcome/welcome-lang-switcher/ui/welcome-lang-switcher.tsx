"use client";

import { MdLanguage, MdChevronRight, MdCheck } from "react-icons/md";
import { locales, type Locale } from "@/i18n/config";
import { LOCALE_LABELS } from "@/shared/lib/locale";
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
        <MdLanguage size={20} aria-hidden />
        <span>{LOCALE_FLAGS[currentLocale]}</span>
        <MdChevronRight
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
                  <MdCheck size={18} className={styles.langCheck} aria-hidden />
                )}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
