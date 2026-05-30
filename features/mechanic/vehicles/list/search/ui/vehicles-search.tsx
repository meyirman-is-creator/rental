"use client";

import { LuSearch, LuX } from "react-icons/lu";
import { useTranslations } from "next-intl";
import styles from "./vehicles-search.module.scss";

interface Props {
  value: string;
  onChange: (next: string) => void;
}

export function VehiclesSearch({ value, onChange }: Props) {
  const t = useTranslations("mechanicVehiclesList.toolbar");
  return (
    <div className={styles.field}>
      <LuSearch className={styles.icon} size={16} aria-hidden />
      <input
        type="search"
        className={styles.input}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={t("search")}
        aria-label={t("search")}
      />
      {value ? (
        <button
          type="button"
          className={styles.clear}
          onClick={() => onChange("")}
          aria-label="clear"
        >
          <LuX size={16} aria-hidden />
        </button>
      ) : null}
    </div>
  );
}
