"use client";

import React from "react";
import { MdSearch, MdClose } from "react-icons/md";
import styles from "@/page-layers/client-list/ui/client-list-page.module.scss";

export function CarListSearch({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className={styles.searchWrap}>
      <MdSearch className={styles.searchIcon} size={20} aria-hidden />
      <input
        className={styles.searchInput}
        type="search"
        placeholder="Поиск по названию..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label="Поиск автомобилей"
      />
      {value && (
        <button
          type="button"
          className={styles.searchClear}
          onClick={() => onChange("")}
          aria-label="Очистить поиск"
        >
          <MdClose size={18} aria-hidden />
        </button>
      )}
    </div>
  );
}
