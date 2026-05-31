"use client";

import { useTranslations } from "next-intl";
import {
  vehicleBucket,
  type FleetVehicle,
  type VehicleBucket,
} from "@/entities/mechanic/vehicle";
import styles from "./vehicle-status-chip.module.scss";

const BUCKET_CLASS: Record<VehicleBucket, string> = {
  inspection: styles.inspection,
  rental: styles.rental,
  delivery: styles.delivery,
  free: styles.free,
  occupied: styles.occupied,
};

interface Props {
  vehicle: FleetVehicle;
}

export function VehicleStatusChip({ vehicle }: Props) {
  const t = useTranslations("mechanicVehiclesFleet");
  const tLabel = useTranslations("mechanicVehiclesFleet.statusLabel");
  const bucket = vehicleBucket(vehicle);

  // Различаем под-тоны inspection: PENDING — янтарный, SERVICE — красный.
  let cls = BUCKET_CLASS[bucket];
  let label: string;
  if (vehicle.statusLabelKey === "requires_inspection") {
    cls = styles.inspectionPending;
    label = tLabel("requires_inspection");
  } else if (vehicle.statusLabelKey === "in_inspection") {
    cls = styles.inspectionService;
    label = tLabel("in_inspection");
    const inspector = vehicle.inspection?.inspectorName;
    if (inspector) {
      label = `${label} · ${inspector}`;
    }
  } else {
    label = vehicle.statusLabel ?? safeStatusLabel(vehicle.status, t);
  }

  return (
    <span className={`${styles.chip} ${cls}`}>
      <span className={styles.dot} aria-hidden />
      {label}
    </span>
  );
}

function safeStatusLabel(
  status: string,
  t: (key: string) => string,
): string {
  const key = `status.${status}`;
  try {
    const v = t(key);
    if (v && v !== key) return v;
  } catch {
    /* ignore */
  }
  return status;
}
