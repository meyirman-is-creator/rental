"use client";

import React, { useState, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useTranslations, useLocale } from "next-intl";
import { MdHeadsetMic, MdLanguage, MdChevronRight, MdCheck } from "react-icons/md";
import { clearTokens } from "@/entities/auth";
import { useAppDispatch } from "@/shared/lib/hooks";
import { clearUser } from "@/entities/auth/model/authSlice";
import { locales, type Locale } from "@/i18n/config";
import { setLocale, LOCALE_LABELS } from "@/shared/lib/locale";
import styles from "./upload-document-header.module.scss";

const LOCALE_FLAGS: Record<Locale, string> = {
  ru: "RU",
  kz: "KZ",
  en: "EN",
  zh: "ZH",
};

interface UploadDocumentHeaderProps {
  onSupportOpen: () => void;
}

export function UploadDocumentHeader({ onSupportOpen }: UploadDocumentHeaderProps) {
  const tCommon = useTranslations("common");
  const router = useRouter();
  const dispatch = useAppDispatch();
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

  const handleLogout = useCallback(() => {
    clearTokens();
    dispatch(clearUser());
    router.push("/auth");
  }, [dispatch, router]);

  return (
    <header className={styles.header}>
      <button
        type="button"
        className={styles.logoutBtn}
        onClick={handleLogout}
        aria-label={tCommon("sidebar.logout")}
        title={tCommon("sidebar.logout")}
      >
        {tCommon("sidebar.logout")}
      </button>

      <div className={styles.headerRight}>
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
        <button
          type="button"
          className={styles.supportBtn}
          onClick={onSupportOpen}
          aria-label={tCommon("sidebar.support") ?? "Support"}
          title={tCommon("sidebar.support") ?? "Support"}
        >
          <MdHeadsetMic size={22} aria-hidden />
        </button>
      </div>
    </header>
  );
}
