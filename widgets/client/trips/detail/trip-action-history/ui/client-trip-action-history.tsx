"use client";

import React from "react";
import { useTranslations } from "next-intl";
import type { ClientTripDetailActionItem } from "@/entities/client/trip/detail";
import { formatClientTripTimeHM } from "@/features/client/trips/detail";
import styles from "@/page-layers/client/trips/detail/ui/client-trip-detail-page.module.scss";

interface ClientTripActionHistoryProps {
  actions: ClientTripDetailActionItem[];
}

const KNOWN_TYPES = new Set([
  "open_vehicle",
  "close_vehicle",
  "give_key",
  "take_key",
  "lock_engine",
  "unlock_engine",
]);

export function ClientTripActionHistory({
  actions,
}: ClientTripActionHistoryProps) {
  const t = useTranslations("clientTripDetail");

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
              <span className={styles.actionsTime}>
                {formatClientTripTimeHM(action.at)}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
