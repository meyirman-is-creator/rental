"use client";

import { useTranslations } from "next-intl";
import { Gauge } from "lucide-react";
import { useAppSelector } from "@/shared/lib/hooks";
import { selectUser } from "@/entities/auth/session";
import {
  formatFuelLevel,
  vehicleBucket,
  type FleetVehicle,
} from "@/entities/mechanic/vehicle";
import {
  PhotoSlider,
  VehicleStatusChip,
} from "@/widgets/mechanic/vehicles/shared";
import { RenterMini } from "../blocks/renter-mini";
import { RentalProjectionMini } from "../blocks/rental-projection-mini";
import { InspectionProgress } from "../blocks/inspection-progress";
import { LastRentalEnd } from "../blocks/last-rental-end";
import { CardActions } from "../blocks/card-actions";
import styles from "./mechanic-vehicle-card.module.scss";

interface Props {
  vehicle: FleetVehicle;
  onOpenOnMap: (vehicle: FleetVehicle) => void;
  onDrawRoute: (vehicle: FleetVehicle) => void;
  onAcceptInspection?: (vehicle: FleetVehicle) => void;
  acceptPending?: boolean;
}

type Mode = "in_use" | "service_other" | "pending" | "fleet";

function pickMode(vehicle: FleetVehicle, viewerId: string | null): Mode {
  if (vehicle.status === "IN_USE") return "in_use";
  if (vehicle.status === "PENDING") return "pending";
  if (vehicle.status === "SERVICE") {
    const insp = vehicle.inspection;
    if (insp?.inspectorId && insp.inspectorId !== viewerId) return "service_other";
    return "pending";
  }
  return "fleet";
}

export function MechanicVehicleCard({
  vehicle,
  onOpenOnMap,
  onDrawRoute,
  onAcceptInspection,
  acceptPending,
}: Props) {
  const t = useTranslations("mechanicVehiclesFleet");
  const tCard = useTranslations("mechanicVehiclesList.card");

  const viewer = useAppSelector(selectUser);
  const viewerId = viewer?.id ?? null;

  const mode = pickMode(vehicle, viewerId);
  const bucket = vehicleBucket(vehicle);
  const isOccupied = bucket === "occupied";
  const fuel = formatFuelLevel(vehicle.fuelLevel);

  // «Принять на осмотр» — только когда машина требует осмотра и нет инспектора.
  const showAccept =
    onAcceptInspection &&
    (vehicle.status === "PENDING" ||
      (vehicle.status === "SERVICE" && !vehicle.inspection?.inspectorId));

  return (
    <div
      role="button"
      tabIndex={0}
      className={`${styles.card} ${vehicle.underInspection ? styles.cardInspection : ""} ${isOccupied ? styles.cardOccupied : ""}`}
      onClick={() => onOpenOnMap(vehicle)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpenOnMap(vehicle);
        }
      }}
    >
      {vehicle.underInspection ? (
        <span className={styles.inspectionBadge}>
          <span className={styles.inspectionBadgeDot} aria-hidden />
          {t("bucket.inspection")}
        </span>
      ) : null}

      <div className={styles.photoWrap}>
        <PhotoSlider photos={vehicle.photos} alt={vehicle.name} />
        {isOccupied ? <div className={styles.photoOverlay} aria-hidden /> : null}
      </div>

      <div className={styles.bottom}>
        <div className={styles.left}>
          <h3 className={styles.name}>{vehicle.name}</h3>
          <VehicleStatusChip vehicle={vehicle} />
        </div>
        <span className={styles.plate}>{vehicle.plateNumber}</span>
      </div>

      {(fuel ||
        vehicle.openPrice > 0 ||
        (mode === "in_use" && vehicle.speed != null && vehicle.speed > 0)) ? (
        <div className={styles.meta}>
          {fuel ? (
            <span className={styles.metaItem}>
              {t("sheet.fuel")}: <span className={styles.metaValue}>{fuel}</span>
            </span>
          ) : null}
          {vehicle.openPrice > 0 ? (
            <span className={styles.metaItem}>
              {t("sheet.openPrice")}:{" "}
              <span className={styles.metaValue}>{vehicle.openPrice} ₸</span>
            </span>
          ) : null}
          {mode === "in_use" && vehicle.speed != null && vehicle.speed > 0 ? (
            <span className={styles.metaItem}>
              <Gauge size={12} strokeWidth={2.2} aria-hidden />{" "}
              <span className={styles.metaValue}>
                {tCard("speed", { kmh: Math.round(vehicle.speed) })}
              </span>
            </span>
          ) : null}
        </div>
      ) : null}

      {/* Статус-зависимые блоки */}
      {mode === "in_use" && vehicle.currentRenterDetails ? (
        <RenterMini renter={vehicle.currentRenterDetails} variant="current" />
      ) : null}
      {mode === "in_use" && vehicle.rentalProjection ? (
        <RentalProjectionMini projection={vehicle.rentalProjection} />
      ) : null}

      {mode === "service_other" && vehicle.lastRenter ? (
        <RenterMini renter={vehicle.lastRenter} variant="last" />
      ) : null}
      {mode === "service_other" && vehicle.inspection ? (
        <InspectionProgress inspection={vehicle.inspection} />
      ) : null}

      {mode === "pending" && vehicle.lastRenter ? (
        <RenterMini renter={vehicle.lastRenter} variant="last" />
      ) : null}
      {mode === "pending" && vehicle.lastRental?.endAt ? (
        <LastRentalEnd endAt={vehicle.lastRental.endAt} />
      ) : null}

      <CardActions
        onOpenOnMap={() => onOpenOnMap(vehicle)}
        onDrawRoute={() => onDrawRoute(vehicle)}
        onAcceptInspection={
          showAccept ? () => onAcceptInspection?.(vehicle) : undefined
        }
        acceptPending={acceptPending}
      />
    </div>
  );
}
