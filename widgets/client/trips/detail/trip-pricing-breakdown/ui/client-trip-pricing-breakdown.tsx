"use client";

import React from "react";
import { useTranslations } from "next-intl";
import type { ClientTripPricingBreakdown } from "@/entities/client/trip/detail";
import { formatClientTripMoney } from "@/features/client/trips/detail";
import styles from "@/page-layers/client/trips/detail/ui/client-trip-detail-page.module.scss";

interface ClientTripPricingBreakdownCardProps {
  breakdown: ClientTripPricingBreakdown;
}

type LineKey =
  | "base_price"
  | "open_fee"
  | "delivery_fee"
  | "waiting_fee"
  | "overtime_fee"
  | "distance_fee"
  | "driver_fee"
  | "rebooking_fee"
  | "delivery_penalty_fee";

const LINE_KEYS: LineKey[] = [
  "base_price",
  "open_fee",
  "delivery_fee",
  "waiting_fee",
  "overtime_fee",
  "distance_fee",
  "driver_fee",
  "rebooking_fee",
  "delivery_penalty_fee",
];

export function ClientTripPricingBreakdownCard({
  breakdown,
}: ClientTripPricingBreakdownCardProps) {
  const t = useTranslations("clientTripDetail");

  return (
    <section className={styles.priceSection}>
      <h3 className={styles.priceTitle}>{t("pricing.title")}</h3>
      <div className={styles.priceCard}>
        {LINE_KEYS.map((key) => {
          const raw = breakdown[key as LineKey];
          if (raw == null) return null;
          if (raw === 0) return null;
          return (
            <div key={key} className={styles.priceRow}>
              <span className={styles.priceLabel}>{t(`pricing.lines.${key}`)}</span>
              <span className={styles.priceValue}>{formatClientTripMoney(raw)}</span>
            </div>
          );
        })}

        {breakdown.fuel_fee > 0 && (
          <div className={styles.priceRow}>
            <span className={styles.priceLabel}>{t("pricing.lines.fuel_fee")}</span>
            <span className={styles.priceValue}>
              {formatClientTripMoney(breakdown.fuel_fee)}
            </span>
          </div>
        )}

        <div className={styles.infoDivider} />

        <div className={styles.priceRow}>
          <span className={styles.priceLabel}>{t("pricing.subtotalWithoutFuel")}</span>
          <span className={styles.priceValue}>
            {formatClientTripMoney(breakdown.subtotal_without_fuel)}
          </span>
        </div>

        <div className={styles.priceTotalRow}>
          <span className={styles.priceTotalLabel}>{t("pricing.total")}</span>
          <span className={styles.priceTotalValue}>
            {formatClientTripMoney(breakdown.total_price)}
          </span>
        </div>

        {breakdown.already_payed != null && (
          <div className={styles.priceRow}>
            <span className={styles.priceLabel}>{t("pricing.alreadyPaid")}</span>
            <span className={styles.priceValue}>
              {formatClientTripMoney(breakdown.already_payed)}
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
