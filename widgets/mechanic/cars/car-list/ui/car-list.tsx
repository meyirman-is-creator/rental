"use client";

import { useTranslations } from "next-intl";
import type { MechanicCar } from "@/entities/mechanic/car";
import { MechanicCarCard } from "../../car-card/ui/car-card";
import styles from "./car-list.module.scss";

export type MechanicCarsFilter = "all" | "needsInspection" | "ready";

interface MechanicCarListProps {
  cars: MechanicCar[];
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  filter: MechanicCarsFilter;
  onFilterChange: (f: MechanicCarsFilter) => void;
}

export function MechanicCarList({
  cars,
  loading,
  error,
  onRetry,
  filter,
  onFilterChange,
}: MechanicCarListProps) {
  const t = useTranslations("mechanicCars");

  const filtered = cars.filter((c) => {
    if (filter === "needsInspection") return c.needsInspection;
    if (filter === "ready") return !c.needsInspection;
    return true;
  });

  return (
    <div>
      <div className={styles.filters}>
        {(["all", "needsInspection", "ready"] as const).map((key) => (
          <button
            key={key}
            type="button"
            className={`${styles.filterChip} ${filter === key ? styles.filterChipActive : ""}`}
            onClick={() => onFilterChange(key)}
          >
            {t(`filter.${key}`)}
          </button>
        ))}
      </div>

      {error ? (
        <div className={styles.error}>
          <span>{error || t("error")}</span>
          {onRetry ? (
            <button
              type="button"
              className={styles.retryBtn}
              onClick={onRetry}
            >
              {t("retry")}
            </button>
          ) : null}
        </div>
      ) : !loading && filtered.length === 0 ? (
        <div className={styles.empty}>{t("empty")}</div>
      ) : (
        <div className={styles.list}>
          {filtered.map((c) => (
            <MechanicCarCard key={c.id} car={c} />
          ))}
        </div>
      )}
    </div>
  );
}
