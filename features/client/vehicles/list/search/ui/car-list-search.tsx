"use client";

import React from "react";
import { MdSearch, MdClose } from "react-icons/md";
import { useTranslations } from "next-intl";
import styles from "@/page-layers/client/vehicles/list/ui/client-list-page.module.scss";

export function CarListSearch({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const t = useTranslations("clientList.search");

  return (
    <div className={styles.searchWrap}>
      <MdSearch className={styles.searchIcon} size={20} aria-hidden />
      <input
        className={styles.searchInput}
        type="search"
        placeholder={t("placeholder")}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label={t("label")}
      />
      {value && (
        <button
          type="button"
          className={styles.searchClear}
          onClick={() => onChange("")}
          aria-label={t("clear")}
        >
          <MdClose size={18} aria-hidden />
        </button>
      )}
    </div>
  );
}
