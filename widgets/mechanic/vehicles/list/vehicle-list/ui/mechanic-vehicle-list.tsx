"use client";

import { useMemo } from "react";
import { useTranslations } from "next-intl";
import {
  vehicleBucket,
  type FleetVehicle,
  type VehicleBucket,
} from "@/entities/mechanic/vehicle";
import { MechanicDeliveryCard } from "../../../delivery/delivery-card";
import { MechanicVehicleSection } from "../../vehicle-section";
import styles from "./mechanic-vehicle-list.module.scss";

interface DeliveryHandlers {
  pendingId: string | null;
  onAccept: (vehicle: FleetVehicle) => void;
  onMarkDelivered: (vehicle: FleetVehicle) => void;
  onOpenOnMap: (vehicle: FleetVehicle) => void;
  onOpenDestination: (vehicle: FleetVehicle) => void;
  onDrawRoute?: (vehicle: FleetVehicle) => void;
}

interface Props {
  vehicles: FleetVehicle[];
  onSelect: (vehicle: FleetVehicle) => void;
  onDrawRoute: (vehicle: FleetVehicle) => void;
  onAcceptInspection?: (vehicle: FleetVehicle) => void;
  acceptPendingId?: string | null;
  /** У механика уже идёт активный осмотр — кнопки приёма залочены. */
  acceptDisabled?: boolean;
  delivery?: DeliveryHandlers;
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
  acceptDisabled,
  delivery,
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
      {SECTION_ORDER.map((bucket) => {
        const items = grouped[bucket];
        if (items.length === 0) return null;
        if (bucket === "delivery" && delivery) {
          return (
            <MechanicVehicleSection
              key={bucket}
              tone="delivery"
              title={tFilter("delivery")}
              vehicles={items}
              onSelect={onSelect}
              onDrawRoute={onDrawRoute}
              renderCard={(vehicle) => (
                <MechanicDeliveryCard
                  key={vehicle.id}
                  vehicle={vehicle}
                  pending={
                    delivery.pendingId === vehicle.id ||
                    delivery.pendingId === vehicle.rentalId
                  }
                  onAccept={delivery.onAccept}
                  onMarkDelivered={delivery.onMarkDelivered}
                  onOpenOnMap={delivery.onOpenOnMap}
                  onOpenDestination={delivery.onOpenDestination}
                  onDrawRoute={delivery.onDrawRoute ?? onDrawRoute}
                />
              )}
            />
          );
        }
        return (
          <MechanicVehicleSection
            key={bucket}
            tone={bucket}
            title={tFilter(bucket)}
            vehicles={items}
            onSelect={onSelect}
            onDrawRoute={onDrawRoute}
            onAcceptInspection={onAcceptInspection}
            acceptPendingId={acceptPendingId}
            acceptDisabled={acceptDisabled}
          />
        );
      })}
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
