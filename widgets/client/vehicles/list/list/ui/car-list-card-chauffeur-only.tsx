"use client";

import React from "react";
import { useTranslations } from "next-intl";
import type { Car } from "@/entities/client/vehicle";
import { formatPrice } from "@/shared/lib/utils";
import {
  BookOnMapButton,
  useBookOnMap,
} from "@/features/client/vehicles/list/book-on-map";
import { PlayExhaustButton } from "@/features/client/vehicles/list/play-exhaust";
import { CarListCardStatus } from "./car-list-card-status";
import styles from "./car-list-card-chauffeur-only.module.scss";

interface Props {
  car: Car;
  PhotoSlider: React.ComponentType<{
    photos: string[];
    name: string;
    dimmed: boolean;
  }>;
}

export function CarListCardChauffeurOnly({ car, PhotoSlider }: Props) {
  const t = useTranslations("clientList.card");
  const openOnMap = useBookOnMap();
  const c = car.chauffeur;
  if (!c) return null;

  const isFree = car.status.toUpperCase() === "FREE";
  const isNew = Boolean(car.is_new);
  const isKzt = c.chauffeur_currency.toUpperCase() === "KZT";

  const fmt = (amount: number) => {
    const value = Math.round(amount);
    return isKzt
      ? formatPrice(value)
      : `${value.toLocaleString("ru-KZ")} ${c.chauffeur_currency}`;
  };

  return (
    <div
      className={`${styles.card} ${isNew ? styles.cardNew : ""}`}
      role="button"
      tabIndex={0}
      onClick={() => openOnMap(car)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openOnMap(car);
        }
      }}
    >
      {isNew && (
        <span className={styles.newBadge}>
          <span className={styles.newBadgeDot} aria-hidden />
          {t("newBadge")}
        </span>
      )}
      <PhotoSlider
        photos={car.photos ?? []}
        name={car.name}
        dimmed={!isFree}
      />
      <div className={styles.cardHeader}>
        <h3 className={styles.cardName}>{car.name}</h3>
        <span className={styles.cardPlate}>{car.plate_number}</span>
      </div>
      <div className={styles.cardBadges}>
        <CarListCardStatus status={car.status} />
        <span
          className={styles.chauffeurOnlyBadge}
          title={c.rental_driver_mode_hint || undefined}
        >
          {t("onlyWithChauffeur")}
        </span>
      </div>
      {car.audio_url && (
        <div className={styles.cardExhaust}>
          <PlayExhaustButton audioUrl={car.audio_url} />
        </div>
      )}

      <div className={styles.pricingTwoCols}>
        <div className={styles.pricingColumn}>
          <p className={styles.pricingColumnTitle}>{t("chauffeurHourly")}</p>
          <div className={styles.pricingLine}>
            <span className={styles.pricingLineLabel}>
              {t("chauffeurRental")}
            </span>
            <span className={styles.pricingLineValue}>
              {fmt(c.chauffeur_driver_hourly_amount_minor)}
            </span>
          </div>
          {c.chauffeur_bodyguard_hourly_amount_minor > 0 && (
            <div className={styles.pricingLine}>
              <span className={styles.pricingLineLabel}>
                {t("chauffeurBodyguard")}
              </span>
              <span className={styles.pricingLineValue}>
                {fmt(c.chauffeur_bodyguard_hourly_amount_minor)}
              </span>
            </div>
          )}
        </div>
        <div className={styles.pricingColumn}>
          <p className={styles.pricingColumnTitle}>{t("chauffeurTwelve")}</p>
          <div className={styles.pricingLine}>
            <span className={styles.pricingLineLabel}>
              {t("chauffeurRental")}
            </span>
            <span className={styles.pricingLineValue}>
              {fmt(c.chauffeur_owner_driver_12h_amount_minor)}
            </span>
          </div>
          {c.chauffeur_owner_bodyguard_12h_amount_minor > 0 && (
            <div className={styles.pricingLine}>
              <span className={styles.pricingLineLabel}>
                {t("chauffeurBodyguard")}
              </span>
              <span className={styles.pricingLineValue}>
                {fmt(c.chauffeur_owner_bodyguard_12h_amount_minor)}
              </span>
            </div>
          )}
        </div>
      </div>

      {isFree && (
        <div className={styles.cardFooter}>
          <BookOnMapButton car={car} />
        </div>
      )}
    </div>
  );
}
