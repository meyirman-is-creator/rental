"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import type { InspectionItem } from "@/entities/mechanic/inspection";
import styles from "./inspection-list.module.scss";

export type MechanicInspectionsFilter = "all" | "completed" | "inProgress";

function formatDate(value: string | null): string | null {
  if (!value) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleString();
}

interface MechanicInspectionListProps {
  items: InspectionItem[];
  loading?: boolean;
  filter: MechanicInspectionsFilter;
  onFilterChange: (f: MechanicInspectionsFilter) => void;
}

export function MechanicInspectionList({
  items,
  loading,
  filter,
  onFilterChange,
}: MechanicInspectionListProps) {
  const t = useTranslations("mechanicInspections");

  const filtered = items.filter((item) => {
    if (filter === "completed") return item.status === "COMPLETED";
    if (filter === "inProgress")
      return item.status === "IN_PROGRESS" || item.status === "PENDING";
    return true;
  });

  return (
    <div>
      <div className={styles.filters}>
        {(["all", "inProgress", "completed"] as const).map((key) => (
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

      {!loading && filtered.length === 0 ? (
        <div className={styles.empty}>{t("empty")}</div>
      ) : (
        <div className={styles.list}>
          {filtered.map((item) => {
            const car =
              [item.carPlate, item.carModel].filter(Boolean).join(" · ") ||
              item.id;
            const start = formatDate(item.startedAt);
            const end = formatDate(item.finishedAt);
            const statusClass =
              item.status === "COMPLETED"
                ? styles.statusCompleted
                : item.status === "IN_PROGRESS"
                  ? styles.statusInProgress
                  : "";
            return (
              <Link
                key={item.id}
                href={`/mechanic/inspections/${item.id}`}
                className={styles.item}
              >
                <div className={styles.head}>
                  <span className={styles.car}>{car}</span>
                  <span className={`${styles.status} ${statusClass}`}>
                    {t(`card.status.${item.status}`)}
                  </span>
                </div>
                {start ? (
                  <span className={styles.meta}>
                    {t("card.started", { date: start })}
                  </span>
                ) : null}
                {end ? (
                  <span className={styles.meta}>
                    {t("card.finished", { date: end })}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
