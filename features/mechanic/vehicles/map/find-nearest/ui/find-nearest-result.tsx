"use client";

import { useTranslations } from "next-intl";
import { MapPin, X } from "lucide-react";
import type { DirectionsResult, RankedVehicle } from "@/entities/mechanic/vehicle";
import styles from "./find-nearest-result.module.scss";

interface Props {
  nearest: RankedVehicle;
  route: DirectionsResult;
  vehicleName: string | null;
  onOpenCar: () => void;
  onReset: () => void;
}

export function FindNearestResult({
  nearest,
  route,
  vehicleName,
  onOpenCar,
  onReset,
}: Props) {
  const t = useTranslations("mechanicVehiclesMap.findNearest.result");

  return (
    <div className={styles.panel}>
      <div className={styles.head}>
        <div className={styles.title}>{vehicleName ?? nearest.id}</div>
        <button
          type="button"
          className={styles.closeBtn}
          onClick={onReset}
          aria-label={t("reset")}
        >
          <X size={16} strokeWidth={2.4} aria-hidden />
        </button>
      </div>
      <div className={styles.meta}>
        <span className={styles.metaItem}>{t("km", { km: route.distanceKm })}</span>
        <span className={styles.metaDot} aria-hidden />
        <span className={styles.metaItem}>{t("min", { min: route.durationMin })}</span>
      </div>
      <button
        type="button"
        className={styles.openCarBtn}
        onClick={onOpenCar}
      >
        <MapPin size={14} strokeWidth={2.4} aria-hidden />
        {t("openCar")}
      </button>
    </div>
  );
}
