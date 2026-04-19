"use client";

import React from "react";
import { useTranslations } from "next-intl";
import type { TripItem } from "@/entities/client/my-car/trip-detail";
import {
  formatMoney,
  formatTripDate,
  formatTripTimeRange,
} from "@/features/client/my-cars/trip-detail/format-trip";
import styles from "@/page-layers/client/my-cars/detail/ui/client-my-car-detail-page.module.scss";

interface TripCardProps {
  trip: TripItem;
}

const KNOWN_RENTAL_KEYS = new Set(["minutes", "hours", "days"]);

export function TripCard({ trip }: TripCardProps) {
  const t = useTranslations("clientMyCarTripDetail");

  const rentalKey = KNOWN_RENTAL_KEYS.has(trip.rental_type)
    ? (trip.rental_type as "minutes" | "hours" | "days")
    : "minutes";
  const rentalLabel = t(`rentalType.${rentalKey}`);

  const classes = [styles.tripCard];
  if (trip.is_owner_trip) classes.push(styles.tripCardOwner);

  const showCosts =
    trip.is_owner_trip &&
    ((trip.fuel_cost ?? 0) > 0 || (trip.delivery_cost ?? 0) > 0);

  /** Показ даты/времени от бронирования; если нет — как раньше от start_time. */
  const tripStartForDisplay =
    trip.reservation_time ?? trip.start_time;

  return (
    <div className={classes.join(" ")}>
      {trip.is_owner_trip && (
        <span className={styles.tripOwnerBadge}>{t("yourTrip")}</span>
      )}

      <div className={styles.tripHeader}>
        <div>
          <p className={styles.tripDate}>{formatTripDate(tripStartForDisplay)}</p>
          <p className={styles.tripTime}>
            {formatTripTimeRange(tripStartForDisplay, trip.end_time)}
          </p>
          <p className={styles.tripType}>{rentalLabel}</p>
        </div>

        <span className={styles.tripEarnings}>{formatMoney(trip.earnings)}</span>
      </div>

      {showCosts && (
        <div className={styles.tripCostsList}>
          {(trip.fuel_cost ?? 0) > 0 && (
            <div className={styles.tripCostRow}>
              <span>{t("fuel")}</span>
              <span className={styles.tripCostValue}>
                {formatMoney(trip.fuel_cost ?? 0)}
              </span>
            </div>
          )}
          {(trip.delivery_cost ?? 0) > 0 && (
            <div className={styles.tripCostRow}>
              <span>{t("delivery")}</span>
              <span className={styles.tripCostValue}>
                {formatMoney(trip.delivery_cost ?? 0)}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
