"use client";

import React from "react";
import { useTranslations } from "next-intl";
import type { MonthOption } from "@/entities/client/my-car/detail";
import styles from "@/page-layers/client/my-cars/detail/ui/client-my-car-detail-page.module.scss";

interface MonthPickerProps {
  months: MonthOption[];
  isSelected: (option: MonthOption) => boolean;
  onSelect: (option: MonthOption) => void;
}

export function MonthPicker({ months, isSelected, onSelect }: MonthPickerProps) {
  const t = useTranslations("clientMyCarDetail");
  const yearSuffix = t("yearSuffix");

  return (
    <div className={styles.monthSection}>
      <p className={styles.monthLabel}>{t("calendar.label")}</p>
      <div className={styles.monthList}>
        {months.map((m) => {
          const active = isSelected(m);
          const classes = [styles.monthChip];
          if (active) classes.push(styles.monthChipActive);
          else if (!m.has_data) classes.push(styles.monthChipMuted);

          return (
            <button
              key={`${m.year}-${m.month}`}
              type="button"
              className={classes.join(" ")}
              onClick={() => onSelect(m)}
            >
              <span className={styles.monthChipTitle}>
                {t(`months.${m.label_key}`)}
              </span>
              <span className={styles.monthChipYear}>
                {yearSuffix ? `${m.year} ${yearSuffix}` : String(m.year)}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
