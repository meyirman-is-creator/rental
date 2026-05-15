"use client";

import React from "react";
import { useTranslations } from "next-intl";
import type { MechanicInspectionMonthOption } from "@/entities/mechanic/inspection/list";
import styles from "@/page-layers/mechanic/inspections/list/ui/mechanic-inspections-list-page.module.scss";

interface MechanicInspectionsMonthPickerProps {
  months: MechanicInspectionMonthOption[];
  isSelected: (option: MechanicInspectionMonthOption) => boolean;
  onSelect: (option: MechanicInspectionMonthOption) => void;
}

export function MechanicInspectionsMonthPicker({
  months,
  isSelected,
  onSelect,
}: MechanicInspectionsMonthPickerProps) {
  const t = useTranslations("mechanicInspections");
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
