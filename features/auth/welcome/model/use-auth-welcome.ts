"use client";

import { useCallback, useEffect, useState } from "react";
import { useLocale } from "next-intl";
import { type Locale } from "@/i18n/config";
import { setLocale } from "@/shared/lib/locale";

export function useAuthWelcome() {
  const currentLocale = useLocale() as Locale;
  const [langOpen, setLangOpen] = useState(false);

  const closeLang = useCallback(() => setLangOpen(false), []);

  const toggleLang = useCallback(() => {
    setLangOpen((o) => !o);
  }, []);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeLang();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [closeLang]);

  const handleLocaleChange = useCallback(
    (locale: Locale) => {
      if (locale !== currentLocale) setLocale(locale);
    },
    [currentLocale]
  );

  return {
    currentLocale,
    langOpen,
    toggleLang,
    closeLang,
    handleLocaleChange,
  };
}
