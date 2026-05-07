"use client";

import type { Locale } from "@/i18n/config";
import { LOCALE_LABELS } from "@/shared/lib/locale";
import styles from "./mechanic-language-switcher.module.scss";

const LOCALE_SHORT: Record<Locale, string> = {
  ru: "RU",
  kz: "kz",
  en: "EN",
  zh: "ZH",
};

interface MechanicLanguageSwitcherProps {
  locales: readonly Locale[];
  currentLocale: Locale;
  sectionTitle: string;
  onLocaleChange: (locale: Locale) => void;
}

export function MechanicLanguageSwitcher({
  locales,
  currentLocale,
  sectionTitle,
  onLocaleChange,
}: MechanicLanguageSwitcherProps) {
  return (
    <section className={styles.sectionCard}>
      <div className={styles.sectionHeader}>
        <span className={styles.sectionTitle}>{sectionTitle}</span>
      </div>
      <div className={styles.langGrid}>
        {locales.map((loc) => (
          <button
            key={loc}
            type="button"
            className={`${styles.langChip} ${loc === currentLocale ? styles.langChipActive : ""}`}
            onClick={() => onLocaleChange(loc)}
            aria-pressed={loc === currentLocale}
          >
            <span className={styles.langChipCode}>{LOCALE_SHORT[loc]}</span>
            <span className={styles.langChipName}>{LOCALE_LABELS[loc]}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
