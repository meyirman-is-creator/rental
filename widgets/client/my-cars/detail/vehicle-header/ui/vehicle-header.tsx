"use client";

import React, { useMemo } from "react";
import { IoCarSportOutline } from "react-icons/io5";
import type { MyCarDetailVehicle } from "@/entities/client/my-car/detail";
import { getImageUrl } from "@/shared/utils/imageUtils";
import styles from "@/page-layers/client/my-cars/detail/ui/client-my-car-detail-page.module.scss";

interface VehicleHeaderProps {
  vehicle: MyCarDetailVehicle;
}

export function VehicleHeader({ vehicle }: VehicleHeaderProps) {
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
        <div className={styles.vehicleNameWrap}>
          <h2 className={styles.vehicleName}>{vehicle.name}</h2>
          <div className={styles.vehicleMeta}>
            {vehicle.auto_class && (
              <span className={styles.vehicleMetaChip}>{vehicle.auto_class}</span>
            )}
            {vehicle.year && <span>{vehicle.year}</span>}
            {vehicle.color && <span>{vehicle.color}</span>}
          </div>
        </div>
        <span className={styles.vehiclePlate}>{vehicle.plate_number}</span>
      </div>
    </div>
  );
}
