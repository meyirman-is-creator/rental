"use client";

import React, { useEffect, useRef, useState } from "react";
import { useLocale } from "next-intl";
import { locales, type Locale } from "@/i18n/config";
import { LOCALE_LABELS, setLocale } from "@/shared/lib/locale";
import styles from "./header-lang-switcher.module.scss";

const LOCALE_SHORT: Record<Locale, string> = {
  ru: "RU",
  kz: "KZ",
  en: "EN",
  zh: "ZH",
};

export function HeaderLangSwitcher({ ariaLabel = "Сменить язык" }: { ariaLabel?: string }) {
  const current = useLocale() as Locale;
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!wrapRef.current) return;
      if (!wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const handlePick = (loc: Locale) => {
    setOpen(false);
    if (loc !== current) setLocale(loc);
  };

  return (
    <div className={styles.wrap} ref={wrapRef}>
      <button
        type="button"
        className={styles.trigger}
        onClick={() => setOpen((v) => !v)}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        {LOCALE_SHORT[current]}
      </button>
      {open ? (
        <ul role="listbox" className={styles.menu}>
          {locales.map((loc) => (
            <li key={loc}>
              <button
                type="button"
                role="option"
                aria-selected={loc === current}
                className={`${styles.item} ${loc === current ? styles.itemActive : ""}`}
                onClick={() => handlePick(loc)}
              >
                <span className={styles.code}>{LOCALE_SHORT[loc]}</span>
                <span className={styles.name}>{LOCALE_LABELS[loc]}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
