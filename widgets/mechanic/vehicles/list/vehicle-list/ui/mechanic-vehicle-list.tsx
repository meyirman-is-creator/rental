"use client";

import { useMemo } from "react";
import { useTranslations } from "next-intl";
import {
  vehicleBucket,
  type FleetVehicle,
  type VehicleBucket,
} from "@/entities/mechanic/vehicle";
import { MechanicVehicleSection } from "../../vehicle-section";
import styles from "./mechanic-vehicle-list.module.scss";

interface Props {
  vehicles: FleetVehicle[];
  onSelect: (vehicle: FleetVehicle) => void;
  onDrawRoute: (vehicle: FleetVehicle) => void;
  onAcceptInspection?: (vehicle: FleetVehicle) => void;
  acceptPendingId?: string | null;
}

const SECTION_ORDER: VehicleBucket[] = [
  "inspection",
  "rental",
  "delivery",
  "free",
  "occupied",
];

export function MechanicVehicleList({
  vehicles,
  onSelect,
  onDrawRoute,
  onAcceptInspection,
  acceptPendingId,
}: Props) {
  const t = useTranslations("mechanicVehiclesList");
  const tFilter = useTranslations("mechanicVehiclesList.filter");

  const grouped = useMemo(() => {
    const map: Record<VehicleBucket, FleetVehicle[]> = {
      inspection: [],
      rental: [],
      delivery: [],
      free: [],
      occupied: [],
    };
    for (const v of vehicles) {
      const bucket = vehicleBucket(v);
      map[bucket].push(v);
    }
    return map;
  }, [vehicles]);

  if (vehicles.length === 0) {
    return <div className={styles.empty}>{t("empty")}</div>;
  }

  return (
    <div className={styles.list}>
      {SECTION_ORDER.map((bucket) => (
        <MechanicVehicleSection
          key={bucket}
          tone={bucket}
          title={tFilter(bucket)}
          vehicles={grouped[bucket]}
          onSelect={onSelect}
          onDrawRoute={onDrawRoute}
          onAcceptInspection={onAcceptInspection}
          acceptPendingId={acceptPendingId}
        />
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
