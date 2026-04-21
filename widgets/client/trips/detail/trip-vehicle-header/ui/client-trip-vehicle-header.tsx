"use client";

import React, { useMemo } from "react";
import { IoCarSportOutline } from "react-icons/io5";
import type { ClientTripDetailVehicle } from "@/entities/client/trip/detail";
import { getImageUrl } from "@/shared/utils/imageUtils";
import styles from "@/page-layers/client/trips/detail/ui/client-trip-detail-page.module.scss";

interface ClientTripVehicleHeaderProps {
  vehicle: ClientTripDetailVehicle;
}

export function ClientTripVehicleHeader({
  vehicle,
}: ClientTripVehicleHeaderProps) {
  const coverUrl = useMemo(
    () => (vehicle.cover_photo ? getImageUrl(vehicle.cover_photo) : null),
    [vehicle.cover_photo],
  );

  return (
    <div className={styles.vehicleHeader}>
      <div className={styles.vehiclePhotoWrap}>
        {coverUrl ? (
          <img
            src={coverUrl}
            alt={vehicle.name}
            className={styles.vehiclePhoto}
          />
        ) : (
          <div className={styles.vehiclePhotoPlaceholder}>
            <IoCarSportOutline size={44} aria-hidden />
          </div>
        )}
      </div>

      <div className={styles.vehicleBottom}>
        <h2 className={styles.vehicleName}>{vehicle.name}</h2>
        <span className={styles.vehiclePlate}>{vehicle.plate_number}</span>
      </div>
    </div>
  );
}
