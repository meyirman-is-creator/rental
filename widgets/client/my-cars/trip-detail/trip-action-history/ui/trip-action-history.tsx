"use client";

import React from "react";
import { useTranslations } from "next-intl";
import type { TripActionItem } from "@/entities/client/my-car/trip-detail";
import { formatTimeHM } from "@/features/client/my-cars/trip-detail";
import styles from "@/page-layers/client/my-cars/trip-detail/ui/client-trip-detail-page.module.scss";

interface TripActionHistoryProps {
  actions: TripActionItem[];
}

const KNOWN_TYPES = new Set([
  "open_vehicle",
  "close_vehicle",
  "give_key",
  "take_key",
  "lock_engine",
  "unlock_engine",
]);

export function TripActionHistory({ actions }: TripActionHistoryProps) {
  const t = useTranslations("clientMyCarTripDetail");

  if (actions.length === 0) return null;

  return (
    <section className={styles.actionsSection}>
      <h3 className={styles.actionsTitle}>{t("actionsTitle")}</h3>

      <div className={styles.actionsCard}>
        {actions.map((action, idx) => {
          const typeKey = KNOWN_TYPES.has(action.type) ? action.type : "unknown";
          const label =
            typeKey === "unknown"
              ? action.type
              : t(`actions.${typeKey}` as const);

          const rowClasses = [styles.actionsRow];
          if (action.status === "failed") rowClasses.push(styles.actionsRowFailed);

          return (
            <div key={`${action.at}-${idx}`} className={rowClasses.join(" ")}>
              <span className={styles.actionsLabel}>{label}</span>
              <span className={styles.actionsTime}>{formatTimeHM(action.at)}</span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
