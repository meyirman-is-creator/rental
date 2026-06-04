"use client";

import { useTranslations } from "next-intl";
import { Clock, MapPin, Navigation, Route as RouteIcon } from "lucide-react";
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
  onOpenDestination?: (vehicle: FleetVehicle) => void;
  onDrawRoute?: (vehicle: FleetVehicle) => void;
}

function formatOrderTime(iso: string | null): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleString(undefined, {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function MechanicDeliveryCard({
  vehicle,
  pending,
  onAccept,
  onMarkDelivered,
  onOpenOnMap,
  onOpenDestination,
  onDrawRoute,
}: Props) {
  const tCard = useTranslations("mechanicVehiclesDelivery.card");
  const tActions = useTranslations("mechanicVehiclesDelivery.actions");
  const tRenter = useTranslations("mechanicVehiclesFleet.renter");

  const status = (vehicle.status ?? "").toUpperCase();
  const canAccept = status === "DELIVERING" && !!vehicle.rentalId;
  const canMarkDelivered = status === "DELIVERING_IN_PROGRESS";

  const renter = vehicle.currentRenterDetails;
  const delivery = vehicle.delivery;
  const orderedAt = formatOrderTime(delivery?.orderedAt ?? null);
  const waitingMin = delivery?.waitingMinutes ?? null;
  const hasDestination = !!delivery?.coordinates && !!onOpenDestination;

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

      {orderedAt || waitingMin != null ? (
        <div className={styles.orderInfo}>
          <Clock size={14} strokeWidth={2.2} aria-hidden />
          <div className={styles.orderInfoText}>
            {orderedAt ? (
              <span className={styles.orderInfoMain}>
                {tCard("orderedAt")}: {orderedAt}
              </span>
            ) : null}
            {waitingMin != null ? (
              <span className={styles.orderInfoSub}>
                {tCard("waitingFor", { min: waitingMin })}
              </span>
            ) : null}
          </div>
        </div>
      ) : null}

      <div className={styles.actions}>
        <button
          type="button"
          className={styles.openOnMap}
          onClick={() => onOpenOnMap(vehicle)}
        >
          <MapPin size={14} strokeWidth={2.4} aria-hidden />
          {tCard("pointCar")}
        </button>

        {onDrawRoute ? (
          <button
            type="button"
            className={styles.drawRoute}
            onClick={() => onDrawRoute(vehicle)}
          >
            <RouteIcon size={14} strokeWidth={2.4} aria-hidden />
            {tCard("drawRoute")}
          </button>
        ) : null}

        {hasDestination ? (
          <button
            type="button"
            className={styles.pointDelivery}
            onClick={() => onOpenDestination?.(vehicle)}
          >
            <Navigation size={14} strokeWidth={2.4} aria-hidden />
            {tCard("pointDelivery")}
          </button>
        ) : null}

        {canAccept ? (
          <button
            type="button"
            className={styles.primaryCta}
            onClick={() => onAccept(vehicle)}
            disabled={pending}
          >
            {pending ? (
              <span className={styles.spinner} aria-hidden />
            ) : null}
            {tActions("accept")}
          </button>
        ) : null}

        {canMarkDelivered ? (
          <button
            type="button"
            className={styles.primaryCta}
            onClick={() => onMarkDelivered(vehicle)}
            disabled={pending}
          >
            {pending ? (
              <span className={styles.spinner} aria-hidden />
            ) : null}
            {tActions("markDelivered")}
          </button>
        ) : null}
      </div>
    </article>
  );
}
