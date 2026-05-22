"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { formatPrice } from "@/shared/lib/utils";
import styles from "./car-list.module.scss";

interface Props {
  price_per_minute: number;
  price_per_hour: number;
  price_per_day: number;
  minutes_tariff_enabled: boolean;
  hourly_tariff_enabled: boolean;
  hourly_min_hours: number;
}

export function CarListCardPrices({
  price_per_minute,
  price_per_hour,
  price_per_day,
  minutes_tariff_enabled,
  hourly_tariff_enabled,
  hourly_min_hours,
}: Props) {
  const t = useTranslations("common.pricing");
  const tCard = useTranslations("clientList.card");

  const hourLabel =
    hourly_min_hours > 1
      ? tCard("hourWithMin", { hours: hourly_min_hours })
      : t("hour");

  const cols: Array<{ key: string; label: string; value: number }> = [];
  if (minutes_tariff_enabled) {
    cols.push({ key: "min", label: t("minute"), value: price_per_minute });
  }
  if (hourly_tariff_enabled) {
    cols.push({ key: "hour", label: hourLabel, value: price_per_hour });
  }
  cols.push({ key: "day", label: t("day"), value: price_per_day });

  return (
    <div className={styles.prices}>
      {cols.map((col, idx) => (
        <React.Fragment key={col.key}>
          {idx > 0 && <div className={styles.priceDivider} />}
          <div className={styles.priceItem}>
            <span className={styles.priceLabel}>{col.label}</span>
            <span className={styles.priceValue}>{formatPrice(col.value)}</span>
          </div>
        </React.Fragment>
      ))}
    </div>
  );
}
