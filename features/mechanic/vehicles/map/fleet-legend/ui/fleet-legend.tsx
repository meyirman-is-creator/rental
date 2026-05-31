"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Info, X } from "lucide-react";
import styles from "./fleet-legend.module.scss";

/** Палитра 1:1 из админки (azv-motors-admin: getStatusColor). */
const STATUS_COLOR_ITEMS = [
  { color: "#16a34a", labelKey: "free" },
  { color: "#f59e0b", labelKey: "inspection" },
  { color: "#991b1b", labelKey: "rental" },
  { color: "#a855f7", labelKey: "reservation" },
  { color: "#6366F1", labelKey: "owner" },
] as const;

const STORAGE_KEY = "azv:mechanic:fleet-legend-open";

function readPersistedOpen(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const v = window.localStorage.getItem(STORAGE_KEY);
    if (v === null) return true;
    return v === "1";
  } catch {
    return true;
  }
}

function persistOpen(value: boolean): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, value ? "1" : "0");
  } catch {
    /* ignore */
  }
}

export function FleetLegend() {
  const t = useTranslations("mechanicVehiclesMap.legend");
  const tColors = useTranslations("mechanicVehiclesMap.legend.colors");

  // SSR-safe default — на сервере и при первом клиентском рендере одинаково.
  const [isOpen, setIsOpen] = useState<boolean>(true);

  // Восстанавливаем сохранённое значение после гидратации.
  useEffect(() => {
    Promise.resolve().then(() => setIsOpen(readPersistedOpen()));
  }, []);

  const toggle = (next: boolean) => {
    setIsOpen(next);
    persistOpen(next);
  };

  if (!isOpen) {
    return (
      <button
        type="button"
        className={styles.bubble}
        onClick={() => toggle(true)}
        aria-label={t("open")}
        title={t("open")}
      >
        <Info size={18} strokeWidth={2} aria-hidden />
      </button>
    );
  }

  return (
    <div className={styles.legend} role="group" aria-label={t("title")}>
      <button
        type="button"
        className={styles.closeBtn}
        onClick={() => toggle(false)}
        aria-label={t("close")}
        title={t("close")}
      >
        <X size={14} strokeWidth={2.5} aria-hidden />
      </button>

      <div className={styles.row}>
        <span
          className={`${styles.swatch} ${styles.swatchRiding}`}
          aria-hidden
        />
        <span className={styles.label}>{t("ridingZone")}</span>
      </div>
      <div className={styles.row}>
        <span
          className={`${styles.swatch} ${styles.swatchCompletion}`}
          aria-hidden
        />
        <span className={styles.label}>{t("completionZone")}</span>
      </div>

      <div className={styles.divider} aria-hidden />
      <span className={styles.sectionTitle}>{t("colors.title")}</span>

      {STATUS_COLOR_ITEMS.map((item) => (
        <div key={item.labelKey} className={styles.row}>
          <span
            className={styles.dot}
            style={{ background: item.color }}
            aria-hidden
          />
          <span className={styles.label}>{tColors(item.labelKey)}</span>
        </div>
      ))}
    </div>
  );
}
