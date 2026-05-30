"use client";

import { useTranslations } from "next-intl";
import { vehicleBucket, type FleetVehicle } from "@/entities/mechanic/vehicle";
import {
  FLEET_FILTERS,
  type FleetFilter,
} from "../model/fleet-filter";
import styles from "./fleet-toolbar.module.scss";

interface FleetToolbarProps {
  value: FleetFilter;
  onChange: (next: FleetFilter) => void;
  vehicles: FleetVehicle[];
}

export function FleetToolbar({ value, onChange, vehicles }: FleetToolbarProps) {
  const t = useTranslations("mechanicVehiclesMap.toolbar");

  const counts = vehicles.reduce<Record<FleetFilter, number>>(
    (acc, v) => {
      acc.all += 1;
      const bucket = vehicleBucket(v);
      if (bucket === "inspection") acc.inspection += 1;
      else if (bucket === "rental") acc.rental += 1;
      else if (bucket === "delivery") acc.delivery += 1;
      else if (bucket === "free") acc.free += 1;
      return acc;
    },
    { all: 0, inspection: 0, rental: 0, delivery: 0, free: 0 },
  );

  return (
    <div className={styles.toolbar} role="group" aria-label={t("all")}>
      {FLEET_FILTERS.map((key) => (
        <button
          key={key}
          type="button"
          className={`${styles.chip} ${value === key ? styles.chipActive : ""}`}
          onClick={() => onChange(key)}
        >
          {t(key)}
          <span className={styles.count}>{counts[key]}</span>
        </button>
      ))}
    </div>
  );
}
