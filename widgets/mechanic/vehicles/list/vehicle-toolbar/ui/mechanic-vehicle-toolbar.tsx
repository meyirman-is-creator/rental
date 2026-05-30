"use client";

import { useTranslations } from "next-intl";
import { MdKeyboardArrowDown, MdKeyboardArrowUp } from "react-icons/md";
import { vehicleBucket, type FleetVehicle } from "@/entities/mechanic/vehicle";
import {
  VEHICLES_FILTERS,
  VehiclesSearch,
  type VehiclesFilter,
} from "@/features/mechanic/vehicles/list";
import styles from "./mechanic-vehicle-toolbar.module.scss";

interface Props {
  search: string;
  onSearchChange: (next: string) => void;
  filter: VehiclesFilter;
  onFilterChange: (next: VehiclesFilter) => void;
  vehicles: FleetVehicle[];
  filteredCount: number;
  collapsed: boolean;
  onCollapseToggle: () => void;
}

export function MechanicVehicleToolbar({
  search,
  onSearchChange,
  filter,
  onFilterChange,
  vehicles,
  filteredCount,
  collapsed,
  onCollapseToggle,
}: Props) {
  const t = useTranslations("mechanicVehiclesList");
  const tFilter = useTranslations("mechanicVehiclesList.filter");
  const tToolbar = useTranslations("mechanicVehiclesList.toolbar");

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
    <>
      <div className={`${styles.wrapper} ${collapsed ? styles.collapsed : ""}`}>
        <VehiclesSearch value={search} onChange={onSearchChange} />
        <div className={styles.filters}>
          {VEHICLES_FILTERS.map((key) => (
            <button
              key={key}
              type="button"
              className={`${styles.chip} ${filter === key ? styles.chipActive : ""}`}
              onClick={() => onFilterChange(key)}
            >
              {tFilter(key)}
              <span className={styles.count}>{counts[key]}</span>
            </button>
          ))}
        </div>
        <p className={styles.summary}>
          {t("available", { count: filteredCount })}
        </p>
      </div>

      <button
        type="button"
        className={styles.toggle}
        onClick={onCollapseToggle}
        aria-expanded={!collapsed}
      >
        {collapsed ? (
          <>
            <MdKeyboardArrowDown size={16} aria-hidden />
            {tToolbar("expand")}
          </>
        ) : (
          <>
            <MdKeyboardArrowUp size={16} aria-hidden />
            {tToolbar("collapse")}
          </>
        )}
      </button>
    </>
  );
}
