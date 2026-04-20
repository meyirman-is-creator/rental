"use client";

import React from "react";
import { useTranslations } from "next-intl";
import type { TripItem } from "@/entities/client/my-car/trip-detail";
import { TripCard } from "@/widgets/client/my-cars/trip-detail";
import styles from "@/page-layers/client/my-cars/detail/ui/client-my-car-detail-page.module.scss";

interface TripsListProps {
  trips: TripItem[];
  carId?: string;
}

export function TripsList({ trips, carId }: TripsListProps) {
  const t = useTranslations("clientMyCarTripDetail");

  return (
    <div className={styles.tripsSection}>
      <p className={styles.tripsTitle}>{t("sectionTitle")}</p>

      {trips.length === 0 ? (
        <div className={styles.tripsEmpty}>{t("empty")}</div>
      ) : (
        <div className={styles.tripsList}>
          {trips.map((trip) => (
            <TripCard key={trip.id} trip={trip} carId={carId} />
          ))}
        </div>
      )}
    </div>
  );
}
