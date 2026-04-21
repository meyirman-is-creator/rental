"use client";

import React from "react";
import { useTranslations } from "next-intl";
import type { ClientTripRouteDay } from "@/entities/client/trip/detail";
import styles from "@/page-layers/client/trips/detail/ui/client-trip-detail-page.module.scss";

interface ClientTripDayTabsProps {
  days: ClientTripRouteDay[];
  selectedIndex: number;
  onSelect: (index: number) => void;
  /** "light" (по умолчанию, на белом фоне) или "dark" (для fullscreen на тёмной подложке). */
  variant?: "light" | "dark";
  /** Узкая полоса под картой на странице поездки — меньше внутренние отступы у скролла. */
  embedded?: boolean;
}

const MONTH_LABELS_RU = [
  "янв",
  "фев",
  "мар",
  "апр",
  "мая",
  "июн",
  "июл",
  "авг",
  "сен",
  "окт",
  "ноя",
  "дек",
];

function formatDayLabel(isoDate: string): string {
  const [yStr, mStr, dStr] = isoDate.split("-");
  const m = Number(mStr);
  const d = Number(dStr);
  if (!Number.isFinite(m) || !Number.isFinite(d)) return isoDate;
  const monthIdx = Math.max(0, Math.min(11, m - 1));
  return `${d} ${MONTH_LABELS_RU[monthIdx]} ${yStr}`;
}

export function ClientTripDayTabs({
  days,
  selectedIndex,
  onSelect,
  variant = "light",
  embedded = false,
}: ClientTripDayTabsProps) {
  const t = useTranslations("clientTripDetail");

  if (days.length === 0) return null;

  const listClasses = [styles.dayTabsList];
  if (variant === "dark") listClasses.push(styles.dayTabsListDark);
  if (embedded) listClasses.push(styles.dayTabsListEmbedded);

  return (
    <div className={listClasses.join(" ")}>
      {days.map((day, idx) => {
        const active = idx === selectedIndex;
        const chipClasses = [styles.dayTabChip];
        if (active) chipClasses.push(styles.dayTabChipActive);
        if (variant === "dark") chipClasses.push(styles.dayTabChipDark);

        return (
          <button
            key={day.date}
            type="button"
            className={chipClasses.join(" ")}
            onClick={() => onSelect(idx)}
          >
            <span className={styles.dayTabTitle}>
              {t("dayPrefix")} {day.day_index}
            </span>
            <span className={styles.dayTabDate}>{formatDayLabel(day.date)}</span>
          </button>
        );
      })}
    </div>
  );
}
