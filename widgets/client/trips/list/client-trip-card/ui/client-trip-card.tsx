"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { IoCarSportOutline } from "react-icons/io5";
import type { ClientTripItem } from "@/entities/client/trip/list";
import {
  formatDurationHuman,
  formatMoney,
  formatTripDate,
  formatTripTimeRange,
} from "@/features/client/my-cars/trip-detail/format-trip";
import { getImageUrl } from "@/shared/utils/imageUtils";
import styles from "@/page-layers/client/trips/list/ui/client-trips-list-page.module.scss";

interface ClientTripCardProps {
  trip: ClientTripItem;
  href?: string;
}

const KNOWN_RENTAL_KEYS = new Set(["minutes", "hours", "days"]);

export function ClientTripCard({ trip, href }: ClientTripCardProps) {
  const t = useTranslations("clientTrips");

  const rentalKey = KNOWN_RENTAL_KEYS.has(trip.rental_type)
    ? (trip.rental_type as "minutes" | "hours" | "days")
    : "minutes";
  const rentalLabel = t(`rentalType.${rentalKey}`);

  const photoUrl = useMemo(
    () =>
      trip.vehicle.cover_photo ? getImageUrl(trip.vehicle.cover_photo) : null,
    [trip.vehicle.cover_photo],
  );

  const tripStartForDisplay = trip.reservation_time ?? trip.start_time;

  const content = (
    <>
      <div className={styles.tripPhotoWrap}>
        {photoUrl ? (
          <img
            src={photoUrl}
            alt={trip.vehicle.name}
            className={styles.tripPhoto}
          />
        ) : (
          <IoCarSportOutline size={32} aria-hidden />
        )}
      </div>

      <div className={styles.tripBody}>
        <div className={styles.tripHeadRow}>
          <h3 className={styles.tripCarName}>{trip.vehicle.name}</h3>
          <span className={styles.tripPrice}>
            {formatMoney(trip.total_price)}
          </span>
        </div>

        {trip.vehicle.plate_number && (
          <span className={styles.tripPlate}>{trip.vehicle.plate_number}</span>
        )}

        <p className={styles.tripDate}>{formatTripDate(tripStartForDisplay)}</p>
        <p className={styles.tripTime}>
          {formatTripTimeRange(tripStartForDisplay, trip.end_time)}
        </p>

        <div className={styles.tripMetaRow}>
          <span className={styles.tripMetaChipAccent + " " + styles.tripMetaChip}>
            {rentalLabel}
          </span>
          {trip.duration_minutes > 0 && (
            <span className={styles.tripMetaChip}>
              {formatDurationHuman(trip.duration_minutes)}
            </span>
          )}
          {trip.with_driver && (
            <span className={styles.tripMetaChip}>{t("withDriver")}</span>
          )}
        </div>

        {trip.fuel_fee > 0 && (
          <div className={styles.tripFuelRow}>
            <span>{t("fuel")}</span>
            <span className={styles.tripFuelValue}>
              {formatMoney(trip.fuel_fee)}
            </span>
          </div>
        )}
      </div>
    </>
  );

  if (href) {
    return (
      <Link href={href} className={styles.tripCard} prefetch={false}>
        {content}
      </Link>
    );
  }

  return <div className={styles.tripCard}>{content}</div>;
}
