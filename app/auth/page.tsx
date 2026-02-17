"use client";

import React, { useState, useCallback, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useTranslations, useLocale } from "next-intl";
import { MdLanguage, MdChevronRight, MdCheck } from "react-icons/md";
import { locales, type Locale } from "@/i18n/config";
import { setLocale, LOCALE_LABELS } from "@/shared/lib/locale";
import styles from "./page.module.scss";

const LOCALE_FLAGS: Record<Locale, string> = {
  ru: "RU",
  kz: "KZ",
  en: "EN",
  zh: "ZH",
};

export default function AuthPage() {
  const t = useTranslations("auth");
  const tCommon = useTranslations("common");
  const currentLocale = useLocale() as Locale;
  const [langOpen, setLangOpen] = useState(false);

  const closeLang = useCallback(() => setLangOpen(false), []);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeLang();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [closeLang]);

  const handleLocaleChange = useCallback((locale: Locale) => {
    if (locale !== currentLocale) setLocale(locale);
  }, [currentLocale]);

  return (
    <div className={styles.container}>
      <div className={styles.backgroundWrap}>
        <Image
          className={styles.backgroundImage}
          src="/main-image.png"
          alt=""
          fill
          priority
          sizes="100vw"
        />
      </div>

      {/* Language switcher — top right */}
      <div className={styles.langWrap}>
        <button
          type="button"
          className={styles.langToggle}
          onClick={() => setLangOpen((o) => !o)}
          aria-expanded={langOpen}
          aria-haspopup="listbox"
          aria-label={tCommon("sidebar.language")}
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
            <div className={styles.langBackdrop} onClick={closeLang} aria-hidden />
            <div className={styles.langDropdown} role="listbox">
              {locales.map((loc) => (
                <button
                  key={loc}
                  type="button"
                  role="option"
                  aria-selected={loc === currentLocale}
                  className={`${styles.langOption} ${loc === currentLocale ? styles.langOptionActive : ""}`}
                  onClick={() => handleLocaleChange(loc)}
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

      <div className={styles.content}>
        <h1 className={styles.headline}>{t("headline")}</h1>
        <p className={styles.subheadline}>{t("subheadline")}</p>
        <div className={styles.buttons}>
          <Link href="/auth/registration" className={`${styles.button} ${styles.register}`}>
            {t("register")}
          </Link>
          <Link href="/auth/login" className={`${styles.button} ${styles.login}`}>
            {t("login")}
          </Link>
        </div>
      </div>
    </div>
  );
}
