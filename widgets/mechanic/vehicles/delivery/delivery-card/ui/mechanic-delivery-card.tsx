"use client";

import { useTranslations } from "next-intl";
import { MapPin } from "lucide-react";
import {
  formatRenterFullName,
  type FleetVehicle,
} from "@/entities/mechanic/vehicle";
import {
  PhotoSlider,
  VehicleStatusChip,
} from "@/widgets/mechanic/vehicles/shared";
import styles from "./mechanic-delivery-card.module.scss";

interface Props {
  vehicle: FleetVehicle;
  pending: boolean;
  onAccept: (vehicle: FleetVehicle) => void;
  onMarkDelivered: (vehicle: FleetVehicle) => void;
  onOpenOnMap: (vehicle: FleetVehicle) => void;
}

export function MechanicDeliveryCard({
  vehicle,
  pending,
  onAccept,
  onMarkDelivered,
  onOpenOnMap,
}: Props) {
  const tCard = useTranslations("mechanicVehiclesDelivery.card");
  const tActions = useTranslations("mechanicVehiclesDelivery.actions");
  const tRenter = useTranslations("mechanicVehiclesFleet.renter");

  const status = (vehicle.status ?? "").toUpperCase();
  const canAccept = status === "DELIVERING" && !!vehicle.rentalId;
  const canMarkDelivered = status === "DELIVERING_IN_PROGRESS";

  const renter = vehicle.currentRenterDetails;

  return (
    <article className={styles.card}>
      <PhotoSlider photos={vehicle.photos} alt={vehicle.name} />

      <div className={styles.head}>
        <div className={styles.headLeft}>
          <h3 className={styles.name}>{vehicle.name}</h3>
          <VehicleStatusChip vehicle={vehicle} />
        </div>
        <span className={styles.plate}>{vehicle.plateNumber}</span>
      </div>

      {renter ? (
        <span className={styles.renter}>
          <span className={styles.renterDot} aria-hidden />
          {tRenter("title")}: {formatRenterFullName(renter) || "—"}
        </span>
      ) : null}

      <div className={styles.actions}>
        <button
          type="button"
          className={`${styles.btn} ${styles.btnSecondary}`}
          onClick={() => onOpenOnMap(vehicle)}
        >
          <MapPin size={14} strokeWidth={2.5} aria-hidden />
          {tCard("openOnMap")}
        </button>

        {canAccept ? (
          <button
            type="button"
            className={`${styles.btn} ${styles.btnPrimary}`}
            onClick={() => onAccept(vehicle)}
            disabled={pending}
          >
            {tActions("accept")}
          </button>
        ) : null}

        {canMarkDelivered ? (
          <button
            type="button"
            className={`${styles.btn} ${styles.btnPrimary}`}
            onClick={() => onMarkDelivered(vehicle)}
            disabled={pending}
          >
            {tActions("markDelivered")}
          </button>
        ) : null}
      </div>
    </article>
  );
}
