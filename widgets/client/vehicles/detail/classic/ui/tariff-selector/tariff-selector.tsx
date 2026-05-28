"use client";

import React from "react";
import { useTranslations } from "next-intl";
import type { Car } from "@/entities/client/vehicle";
import { formatPrice, cn } from "@/shared/lib/utils";
import type { ClassicTariff } from "../../model/classic.types";
import styles from "./tariff-selector.module.scss";

const ORDER: ClassicTariff[] = ["minute", "hour", "day"];

type Props = {
  car: Car;
  value: ClassicTariff;
  onChange: (next: ClassicTariff) => void;
};

export function TariffSelector({ car, value, onChange }: Props) {
  const t = useTranslations("clientMap.tariff");
  const prices: Record<ClassicTariff, number> = {
    minute: car.price_per_minute,
    hour: car.price_per_hour,
    day: car.price_per_day,
  };

  return (
    <div className={styles.tariffSelector} role="tablist">
      {ORDER.map((tf) => (
        <button
          key={tf}
          type="button"
          role="tab"
          aria-selected={value === tf}
          className={cn(styles.tariffTab, value === tf && styles.tariffTabActive)}
          onClick={() => onChange(tf)}
        >
          <span className={styles.tariffTabLabel}>{t(tf)}</span>
          <span className={styles.tariffTabPrice}>{formatPrice(prices[tf])}</span>
        </button>
      ))}
    </div>
  );
}
