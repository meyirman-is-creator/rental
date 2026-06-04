"use client";

import { useTranslations } from "next-intl";
import type { FleetVehicle } from "@/entities/mechanic/vehicle";
import { MechanicDeliveryCard } from "../../delivery-card";
import styles from "./mechanic-delivery-list.module.scss";

interface Props {
  vehicles: FleetVehicle[];
  pendingId: string | null;
  onAccept: (vehicle: FleetVehicle) => void;
  onMarkDelivered: (vehicle: FleetVehicle) => void;
  onOpenOnMap: (vehicle: FleetVehicle) => void;
  onOpenDestination?: (vehicle: FleetVehicle) => void;
  onDrawRoute?: (vehicle: FleetVehicle) => void;
}

export function MechanicDeliveryList({
  vehicles,
  pendingId,
  onAccept,
  onMarkDelivered,
  onOpenOnMap,
  onOpenDestination,
  onDrawRoute,
}: Props) {
  const t = useTranslations("mechanicVehiclesDelivery");

  if (vehicles.length === 0) {
    return <div className={styles.empty}>{t("empty")}</div>;
  }

  return (
    <div className={styles.list}>
      {vehicles.map((v) => (
        <MechanicDeliveryCard
          key={v.id}
          vehicle={v}
          pending={pendingId === v.id || pendingId === v.rentalId}
          onAccept={onAccept}
          onMarkDelivered={onMarkDelivered}
          onOpenOnMap={onOpenOnMap}
          onOpenDestination={onOpenDestination}
          onDrawRoute={onDrawRoute}
        />
      ))}
    </div>
  );
}

interface ErrorProps {
  message?: string;
  onRetry?: () => void;
}

export function MechanicDeliveryListError({ message, onRetry }: ErrorProps) {
  const t = useTranslations("mechanicVehiclesDelivery");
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
