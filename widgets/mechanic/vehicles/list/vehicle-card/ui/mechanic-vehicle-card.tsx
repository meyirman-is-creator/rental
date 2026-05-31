"use client";

import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { MapPin, Route as RouteIcon } from "lucide-react";
import {
  formatDeadlineTime,
  formatFuelLevel,
  formatRenterFullName,
  type FleetVehicle,
} from "@/entities/mechanic/vehicle";
import {
  PhotoSlider,
  VehicleStatusChip,
} from "@/widgets/mechanic/vehicles/shared";
import styles from "./mechanic-vehicle-card.module.scss";

interface Props {
  vehicle: FleetVehicle;
  onClick: (vehicle: FleetVehicle) => void;
}

function pickDeadline(vehicle: FleetVehicle): string | null {
  const projection = vehicle.rentalProjection;
  if (!projection) return null;
  const candidates = [
    "estimated_end_time",
    "estimated_finish_at",
    "deadline",
    "rental_deadline",
    "finish_at",
    "ends_at",
  ];
  for (const key of candidates) {
    const v = projection[key];
    if (typeof v === "string") return v;
  }
  return null;
}

export function MechanicVehicleCard({ vehicle, onClick }: Props) {
  const t = useTranslations("mechanicVehiclesFleet");
  const tCard = useTranslations("mechanicVehiclesList.card");
  const tInspection = useTranslations("mechanicVehiclesFleet.inspection");
  const tRenter = useTranslations("mechanicVehiclesFleet.renter");
  const tProjection = useTranslations("mechanicVehiclesFleet.projection");
  const router = useRouter();

  const fuel = formatFuelLevel(vehicle.fuelLevel);
  const renter = vehicle.currentRenterDetails;
  const inspection = vehicle.inspection;
  const deadline = formatDeadlineTime(pickDeadline(vehicle));

  const handleDrawRoute = (e: React.MouseEvent | React.KeyboardEvent) => {
    e.stopPropagation();
    router.push(`/mechanic/vehicles/${vehicle.id}/directions`);
  };

  return (
    <div
      role="button"
      tabIndex={0}
      className={`${styles.card} ${vehicle.underInspection ? styles.cardInspection : ""}`}
      onClick={() => onClick(vehicle)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick(vehicle);
        }
      }}
    >
      {vehicle.underInspection ? (
        <span className={styles.inspectionBadge}>
          <span className={styles.inspectionBadgeDot} aria-hidden />
          {t("bucket.inspection")}
        </span>
      ) : null}

      <PhotoSlider photos={vehicle.photos} alt={vehicle.name} />

      <div className={styles.bottom}>
        <div className={styles.left}>
          <h3 className={styles.name}>{vehicle.name}</h3>
          <VehicleStatusChip vehicle={vehicle} />
        </div>
        <span className={styles.plate}>{vehicle.plateNumber}</span>
      </div>

      {(fuel || vehicle.openPrice > 0) ? (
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
        </div>
      ) : null}

      {inspection ? (
        <span className={styles.inspector}>
          <span className={styles.inspectorDot} aria-hidden />
          {tInspection("inspector")}:{" "}
          {inspection.inspectorName ?? tInspection("noInspector")}
        </span>
      ) : null}

      {renter ? (
        <span className={styles.renter}>
          <span className={styles.renterDot} aria-hidden />
          {tRenter("title")}: {formatRenterFullName(renter) || "—"}
        </span>
      ) : null}

      {deadline ? (
        <span className={styles.deadline}>
          <span className={styles.deadlineDot} aria-hidden />
          {tProjection("freesAt", { time: deadline })}
        </span>
      ) : null}

      <div className={styles.actions}>
        <span className={styles.openOnMap}>
          <MapPin size={14} strokeWidth={2.5} aria-hidden />
          {tCard("openOnMap")}
        </span>
        {vehicle.underInspection ? (
          <button
            type="button"
            className={styles.drawRoute}
            onClick={handleDrawRoute}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") handleDrawRoute(e);
            }}
          >
            <RouteIcon size={14} strokeWidth={2.5} aria-hidden />
            {tCard("drawRoute")}
          </button>
        ) : null}
      </div>
    </div>
  );
}
