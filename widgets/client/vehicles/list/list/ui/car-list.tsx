"use client";

import React, { useMemo, useState } from "react";
import { Car, carStatusBucket } from "@/entities/client/vehicle";
import { getImageUrl } from "@/shared/utils/imageUtils";
import { useTranslations } from "next-intl";
import { IoCarSportOutline } from "react-icons/io5";
import {
  MdBatteryChargingFull,
  MdChevronLeft,
  MdChevronRight,
  MdLocalGasStation,
} from "react-icons/md";
import { BookOnMapButton } from "@/features/client/vehicles/list/book-on-map";
import { SubscribeNotifyButton } from "@/features/client/vehicles/list/subscribe-notify";
import { PlayExhaustButton } from "@/features/client/vehicles/list/play-exhaust";
import { CarListCardStatus } from "./car-list-card-status";
import { CarListCardPrices } from "./car-list-card-prices";
import { CarListCardChauffeurOnly } from "./car-list-card-chauffeur-only";
import styles from "./car-list.module.scss";

function formatDeadline(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  const today = new Date();
  const sameDay =
    d.getFullYear() === today.getFullYear() &&
    d.getMonth() === today.getMonth() &&
    d.getDate() === today.getDate();
  if (sameDay) return `${hh}:${mm}`;
  const dd = String(d.getDate()).padStart(2, "0");
  const mo = String(d.getMonth() + 1).padStart(2, "0");
  return `${dd}.${mo} ${hh}:${mm}`;
}

function CardPhotoSlider({
  photos,
  name,
  dimmed,
}: {
  photos: string[];
  name: string;
  dimmed: boolean;
}) {
  const t = useTranslations("clientList.card");
  const [index, setIndex] = useState(0);
  const urls = useMemo(
    () => photos.map((p) => getImageUrl(p)).filter(Boolean) as string[],
    [photos]
  );

  if (urls.length === 0) {
    return (
      <div
        className={`${styles.cardPhoto} ${dimmed ? styles.cardPhotoDimmed : ""}`}
      >
        <div className={styles.cardPhotoPlaceholder}>
          <IoCarSportOutline size={40} />
        </div>
      </div>
    );
  }

  const hasMultiple = urls.length > 1;
  const prev = () => setIndex((i) => (i - 1 + urls.length) % urls.length);
  const next = () => setIndex((i) => (i + 1) % urls.length);

  return (
    <div
      className={`${styles.cardPhoto} ${dimmed ? styles.cardPhotoDimmed : ""}`}
    >
      <img
        src={urls[index] ?? urls[0]}
        alt={name}
        className={styles.cardPhotoImg}
      />
      {hasMultiple && (
        <>
          <button
            type="button"
            className={`${styles.cardArrow} ${styles.cardArrowLeft}`}
            onClick={(e) => {
              e.stopPropagation();
              prev();
            }}
            aria-label={t("prevPhoto")}
          >
            <MdChevronLeft size={22} />
          </button>
          <button
            type="button"
            className={`${styles.cardArrow} ${styles.cardArrowRight}`}
            onClick={(e) => {
              e.stopPropagation();
              next();
            }}
            aria-label={t("nextPhoto")}
          >
            <MdChevronRight size={22} />
          </button>
          <div className={styles.cardPhotoDots}>
            {urls.map((_, i) => (
              <button
                key={i}
                type="button"
                className={`${styles.cardPhotoDot} ${i === index ? styles.cardPhotoDotActive : ""}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setIndex(i);
                }}
                aria-label={t("photo", { number: i + 1 })}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function CarListCardRegular({
  car,
  onFreeCarClick,
}: {
  car: Car;
  onFreeCarClick?: (car: Car) => void;
}) {
  const t = useTranslations("clientList.card");
  const bucket = carStatusBucket(car.status);
  const isFree = bucket === "free";
  const isNew = Boolean(car.is_new);

  const handleClick = () => {
    if (isFree && onFreeCarClick) onFreeCarClick(car);
  };

  return (
    <div
      className={`${styles.card} ${!isFree ? styles.cardBusy : ""} ${isNew ? styles.cardNew : ""}`}
      onClick={handleClick}
    >
      {isNew && (
        <span className={styles.newBadge}>
          <span className={styles.newBadgeDot} aria-hidden />
          {t("newBadge")}
        </span>
      )}
      <CardPhotoSlider
        photos={car.photos ?? []}
        name={car.name}
        dimmed={!isFree}
      />
      <div className={styles.cardBottom}>
        <div className={styles.cardBottomLeft}>
          <h3 className={styles.cardName}>{car.name}</h3>
          <CarListCardStatus status={car.status} />
          {!isFree && car.rental_deadline && (
            <span className={styles.deadlineNote}>
              <span className={styles.deadlineDot} aria-hidden />
              {t("freesAt", { time: formatDeadline(car.rental_deadline) })}
            </span>
          )}
        </div>
        <div className={styles.cardBottomRight}>
          {car.fuel_level != null && (
            <span className={styles.fuelBadge}>
              {car.body_type === "ELECTRIC" ? (
                <MdBatteryChargingFull size={14} aria-hidden />
              ) : (
                <MdLocalGasStation size={14} aria-hidden />
              )}
              {Math.round(car.fuel_level)}%
            </span>
          )}
          <span className={styles.cardPlate}>{car.plate_number}</span>
        </div>
      </div>
      {car.audio_url && (
        <div className={styles.cardExhaust}>
          <PlayExhaustButton audioUrl={car.audio_url} />
        </div>
      )}
      <CarListCardPrices
        price_per_minute={car.price_per_minute}
        price_per_hour={car.price_per_hour}
        price_per_day={car.price_per_day}
        minutes_tariff_enabled={car.minutes_tariff_enabled}
        hourly_tariff_enabled={car.hourly_tariff_enabled}
        hourly_min_hours={car.hourly_min_hours}
      />
      {isFree && (
        <div className={styles.cardFooter}>
          <BookOnMapButton car={car} />
        </div>
      )}
      <div className={styles.cardNotify}>
        <SubscribeNotifyButton car={car} />
      </div>
    </div>
  );
}

function CarListCard({
  car,
  onFreeCarClick,
}: {
  car: Car;
  onFreeCarClick?: (car: Car) => void;
}) {
  const isChauffeurOnly =
    car.chauffeur?.chauffeur_enabled &&
    car.chauffeur?.rental_driver_mode === "CHAUFFEUR_ONLY";

  if (isChauffeurOnly) {
    return <CarListCardChauffeurOnly car={car} PhotoSlider={CardPhotoSlider} />;
  }
  return <CarListCardRegular car={car} onFreeCarClick={onFreeCarClick} />;
}

export function CarList({
  cars,
  onFreeCarClick,
}: {
  cars: Car[];
  onFreeCarClick?: (car: Car) => void;
}) {
  const t = useTranslations("clientList");

  return (
    <div className={styles.list}>
      {cars.map((car) => (
        <CarListCard key={car.id} car={car} onFreeCarClick={onFreeCarClick} />
      ))}
      {cars.length === 0 && (
        <div className={styles.empty}>
          <p>{t("empty")}</p>
        </div>
      )}
    </div>
  );
}
