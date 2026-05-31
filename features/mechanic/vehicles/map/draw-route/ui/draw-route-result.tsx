"use client";

import { useTranslations } from "next-intl";
import { X } from "lucide-react";
import type { DirectionsResult } from "@/entities/mechanic/vehicle";
import styles from "./draw-route-result.module.scss";

interface Props {
  route: DirectionsResult;
  onClose: () => void;
}

export function DrawRouteResult({ route, onClose }: Props) {
  const t = useTranslations("mechanicVehiclesMap.drawRoute.result");
  return (
    <div className={styles.panel}>
      <div className={styles.meta}>
        <span className={styles.metaItem}>{t("km", { km: route.distanceKm })}</span>
        <span className={styles.metaDot} aria-hidden />
        <span className={styles.metaItem}>{t("min", { min: route.durationMin })}</span>
      </div>
      <button
        type="button"
        className={styles.closeBtn}
        onClick={onClose}
        aria-label={t("close")}
      >
        <X size={14} strokeWidth={2.4} aria-hidden />
      </button>
    </div>
  );
}
