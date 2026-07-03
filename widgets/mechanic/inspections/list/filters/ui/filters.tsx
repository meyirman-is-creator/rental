"use client";

import React from "react";
import { useTranslations } from "next-intl";
import type { InspectionsListFilter } from "@/features/mechanic/inspections/list/filter";
import styles from "@/page-layers/mechanic/inspections/list/ui/mechanic-inspections-list-page.module.scss";

interface MechanicInspectionsFiltersProps {
  value: InspectionsListFilter;
  onChange: (value: InspectionsListFilter) => void;
}

const OPTIONS: InspectionsListFilter[] = ["all", "inProgress", "completed"];

export function MechanicInspectionsFilters({
  value,
  onChange,
}: MechanicInspectionsFiltersProps) {
  const t = useTranslations("mechanicInspections.filter");

  return (
    <div className={styles.filtersSection}>
      <div className={styles.filterList}>
        {OPTIONS.map((opt) => {
          const active = value === opt;
          const classes = [styles.filterChip];
          if (active) classes.push(styles.filterChipActive);
          return (
            <button
              key={opt}
              type="button"
              className={classes.join(" ")}
              onClick={() => onChange(opt)}
            >
              {t(opt)}
            </button>
          );
        })}
      </div>
    </div>
  );
}
