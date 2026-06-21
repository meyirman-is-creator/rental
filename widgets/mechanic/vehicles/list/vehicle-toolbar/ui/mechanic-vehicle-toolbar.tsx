"use client";

import { useTranslations } from "next-intl";
import { vehicleBucket, type FleetVehicle } from "@/entities/mechanic/vehicle";
import {
  VEHICLES_FILTERS,
  type VehiclesFilter,
} from "@/features/mechanic/vehicles/list";
import styles from "./mechanic-vehicle-toolbar.module.scss";

interface Props {
  filter: VehiclesFilter;
  onFilterChange: (next: VehiclesFilter) => void;
  vehicles: FleetVehicle[];
  filteredCount: number;
}

// Поисковая строка убрана: на странице `/mechanic/vehicles/list` она
// больше не нужна. Toолбар сводится к чипам-фильтрам и итоговому
// счётчику.
export function MechanicVehicleToolbar({
  filter,
  onFilterChange,
  vehicles,
  filteredCount,
}: Props) {
  const t = useTranslations("mechanicVehiclesList");
  const tFilter = useTranslations("mechanicVehiclesList.filter");

  const counts = vehicles.reduce<Record<VehiclesFilter, number>>(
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
    <div className={styles.wrapper}>
      <div className={styles.filters} role="tablist">
        {VEHICLES_FILTERS.map((key) => {
          const active = filter === key;
          return (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={active}
              className={`${styles.chip} ${active ? styles.chipActive : ""}`}
              onClick={() => onFilterChange(key)}
            >
              {tFilter(key)}
              <span className={styles.count}>{counts[key]}</span>
            </button>
          );
        })}
      </div>
      <p className={styles.summary}>
        {t("available", { count: filteredCount })}
      </p>
    </div>
  );
}
