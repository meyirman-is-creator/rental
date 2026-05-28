"use client";

import React from "react";
import { MdLocalGasStation, MdBatteryChargingFull } from "react-icons/md";
import { useTranslations } from "next-intl";
import type { Car } from "@/entities/client/vehicle";
import { cn } from "@/shared/lib/utils";
import styles from "./vehicle-header.module.scss";

type Props = {
  car: Car;
  showChauffeurBadge?: boolean;
  className?: string;
};

export function VehicleHeader({ car, showChauffeurBadge = false, className }: Props) {
  const t = useTranslations("clientMap");
  return (
    <div className={cn(styles.header, className)}>
      <div className={styles.headerTitleBlock}>
        <h3 className={styles.carName}>{car.name}</h3>
        {showChauffeurBadge && (
          <span className={styles.chauffeurBadge}>{t("chauffeurBadge")}</span>
        )}
      </div>
      <div className={styles.headerRight}>
        {car.fuel_level != null && (
          <span className={styles.fuelBadge}>
            {car.body_type === "ELECTRIC" ? (
              <MdBatteryChargingFull size={16} aria-hidden />
            ) : (
              <MdLocalGasStation size={16} aria-hidden />
            )}
            {Math.round(car.fuel_level)}%
          </span>
        )}
        <span className={styles.plateBadge}>{car.plate_number}</span>
      </div>
    </div>
  );
}
