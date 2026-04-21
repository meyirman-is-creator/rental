"use client";

import React from "react";
import { useTranslations } from "next-intl";
import type { ClientTripDetail } from "@/entities/client/trip/detail";
import { formatClientTripMoney } from "@/features/client/trips/detail";
import styles from "@/page-layers/client/trips/detail/ui/client-trip-detail-page.module.scss";

interface ClientTripPriceCardProps {
  trip: ClientTripDetail;
}

/**
 * Блок «Стоимость поездки» с точки зрения клиента.
 * Показывает дополнительные сборы (топливо / доставка), если они > 0,
 * и итоговую сумму `total_price`, которую клиент заплатил.
 */
export function ClientTripPriceCard({ trip }: ClientTripPriceCardProps) {
  const t = useTranslations("clientTripDetail");

  const fuel = Math.max(0, Math.trunc(trip.fuel_fee ?? 0));
  const delivery = Math.max(0, Math.trunc(trip.delivery_fee ?? 0));

  return (
    <section className={styles.priceSection}>
      <h3 className={styles.priceTitle}>{t("priceInfo.title")}</h3>

      <div className={styles.priceCard}>
        {fuel > 0 && (
          <Row
            label={t("fuel")}
            value={formatClientTripMoney(fuel)}
            muted
          />
        )}
        {delivery > 0 && (
          <Row
            label={t("delivery")}
            value={formatClientTripMoney(delivery)}
            muted
          />
        )}

        <div className={styles.priceTotalRow}>
          <span className={styles.priceTotalLabel}>
            {t("priceInfo.totalPaid")}
          </span>
          <span className={styles.priceTotalValue}>
            {formatClientTripMoney(trip.total_price)}
          </span>
        </div>
      </div>
    </section>
  );
}

function Row({
  label,
  value,
  muted,
}: {
  label: string;
  value: string;
  muted?: boolean;
}) {
  const valueClasses = [styles.priceValue];
  if (muted) valueClasses.push(styles.priceValueMuted);
  return (
    <div className={styles.priceRow}>
      <span className={styles.priceLabel}>{label}</span>
      <span className={valueClasses.join(" ")}>{value || "—"}</span>
    </div>
  );
}
