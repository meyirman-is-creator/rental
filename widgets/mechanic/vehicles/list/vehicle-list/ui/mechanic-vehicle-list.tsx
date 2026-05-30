"use client";

import { useTranslations } from "next-intl";
import type { FleetVehicle } from "@/entities/mechanic/vehicle";
import { MechanicVehicleCard } from "../../vehicle-card";
import styles from "./mechanic-vehicle-list.module.scss";

interface Props {
  vehicles: FleetVehicle[];
  onSelect: (vehicle: FleetVehicle) => void;
}

export function MechanicVehicleList({ vehicles, onSelect }: Props) {
  const t = useTranslations("mechanicVehiclesList");

  if (vehicles.length === 0) {
    return <div className={styles.empty}>{t("empty")}</div>;
  }

  return (
    <div className={styles.list}>
      {vehicles.map((v) => (
        <MechanicVehicleCard key={v.id} vehicle={v} onClick={onSelect} />
      ))}
    </div>
  );
}

interface ErrorProps {
  message?: string;
  onRetry?: () => void;
}

export function MechanicVehicleListError({ message, onRetry }: ErrorProps) {
  const t = useTranslations("mechanicVehiclesList");
  return (
    <div className={styles.error}>
      <span>{message ?? t("loadError")}</span>
      {onRetry ? (
        <button type="button" className={styles.retryBtn} onClick={onRetry}>
          {t("retry")}
        </button>
      ) : null}
    </div>
  );
}
