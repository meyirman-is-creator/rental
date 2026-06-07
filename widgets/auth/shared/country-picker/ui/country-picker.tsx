"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, Search, X, Check } from "lucide-react";
import { COUNTRIES, type Country } from "@/shared/lib/phone-country";
import styles from "./country-picker.module.scss";

interface CountryPickerProps {
  country: Country;
  onChange: (country: Country) => void;
  searchPlaceholder?: string;
  ariaLabel?: string;
}

export function CountryPicker({
  country,
  onChange,
  searchPlaceholder = "Search country",
  ariaLabel = "Country code",
}: CountryPickerProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const buttonRef = useRef<HTMLButtonElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      const id = window.setTimeout(() => searchRef.current?.focus(), 60);
      return () => window.clearTimeout(id);
    }
    return undefined;
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return COUNTRIES;
    return COUNTRIES.filter((c) => {
      const name = c.name.toLowerCase();
      const iso = c.iso2.toLowerCase();
      const code = c.dialCode;
      return name.includes(q) || iso.includes(q) || code.includes(q) || ("+" + code).includes(q);
    });
  }, [query]);

  const handleSelect = (c: Country) => {
    onChange(c);
    setOpen(false);
    setQuery("");
  };

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className={styles.trigger}
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={ariaLabel}
      >
        <span className={styles.flag} aria-hidden>
          {country.flag}
        </span>
        <span className={styles.dialCode}>+{country.dialCode}</span>
        <ChevronDown size={16} strokeWidth={2} className={styles.chevron} aria-hidden />
      </button>

      {open && (
        <div className={styles.overlay} role="dialog" aria-modal="true" onClick={() => setOpen(false)}>
          <div className={styles.sheet} onClick={(e) => e.stopPropagation()}>
            <div className={styles.handle} aria-hidden />
            <div className={styles.sheetHeader}>
              <h3 className={styles.sheetTitle}>{ariaLabel}</h3>
              <button
                type="button"
                className={styles.closeBtn}
                onClick={() => setOpen(false)}
                aria-label="Close"
              >
                <X size={18} strokeWidth={2.2} aria-hidden />
              </button>
            </div>

            <div className={styles.searchWrap}>
              <Search size={18} strokeWidth={2} className={styles.searchIcon} aria-hidden />
              <input
                ref={searchRef}
                type="search"
                className={styles.searchInput}
                placeholder={searchPlaceholder}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                autoComplete="off"
              />
            </div>

            <ul className={styles.list} role="listbox">
              {filtered.length === 0 && (
                <li className={styles.empty}>—</li>
              )}
              {filtered.map((c) => {
                const active = c.iso2 === country.iso2;
                return (
                  <li key={c.iso2}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={active}
                      className={`${styles.option} ${active ? styles.optionActive : ""}`}
                      onClick={() => handleSelect(c)}
                    >
                      <span className={styles.optionFlag} aria-hidden>
                        {c.flag}
                      </span>
                      <span className={styles.optionName}>{c.name}</span>
                      <span className={styles.optionCode}>+{c.dialCode}</span>
                      {active && (
                        <Check size={16} strokeWidth={2.4} className={styles.optionCheck} aria-hidden />
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      )}
    </>
  );
}
