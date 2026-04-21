"use client";

import React from "react";
import { useTranslations } from "next-intl";
import type { ClientTripItem } from "@/entities/client/trip/list";
import { ClientTripCard } from "@/widgets/client/trips/list/client-trip-card";
import styles from "@/page-layers/client/trips/list/ui/client-trips-list-page.module.scss";

interface ClientTripsListProps {
  trips: ClientTripItem[];
  buildHref?: (trip: ClientTripItem) => string | undefined;
}

export function ClientTripsList({ trips, buildHref }: ClientTripsListProps) {
  const t = useTranslations("clientTrips");

  return (
    <div className={styles.tripsSection}>
      <p className={styles.tripsTitle}>{t("sectionTitle")}</p>

      {trips.length === 0 ? (
        <div className={styles.tripsEmpty}>{t("empty")}</div>
      ) : (
        <div className={styles.tripsList}>
          {trips.map((trip) => (
            <ClientTripCard
              key={trip.id}
              trip={trip}
              href={buildHref?.(trip)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
