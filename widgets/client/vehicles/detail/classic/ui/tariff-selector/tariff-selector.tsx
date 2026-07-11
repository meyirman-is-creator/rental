"use client";

import React from "react";
import { useTranslations } from "next-intl";
import type { Car } from "@/entities/client/vehicle";
import { formatPrice, cn } from "@/shared/lib/utils";
import type { ClassicTariff } from "../../model/classic.types";
import { availableTariffs } from "../../model/available-tariffs";
import styles from "./tariff-selector.module.scss";

type Props = {
  car: Car;
  value: ClassicTariff;
  onChange: (next: ClassicTariff) => void;
};

export function TariffSelector({ car, value, onChange }: Props) {
  const t = useTranslations("clientMap.tariff");
  const tCard = useTranslations("clientList.card");
  const prices: Record<ClassicTariff, number> = {
    minute: car.price_per_minute,
    hour: car.price_per_hour,
    day: car.price_per_day,
  };
  const tabs = availableTariffs(car);

  const labelFor = (tf: ClassicTariff): string => {
    if (tf === "hour" && car.hourly_min_hours > 1) {
      return tCard("hourWithMin", { hours: car.hourly_min_hours });
    }
    return t(tf);
  };

  return (
    <div className={styles.tariffSelector} role="tablist">
      {tabs.map((tf) => (
        <button
          key={tf}
          type="button"
          role="tab"
          aria-selected={value === tf}
          className={cn(styles.tariffTab, value === tf && styles.tariffTabActive)}
          onClick={() => onChange(tf)}
        >
          <span className={styles.tariffTabLabel}>{labelFor(tf)}</span>
          <span className={styles.tariffTabPrice}>{formatPrice(prices[tf])}</span>
        </button>
      ))}
    </div>
  );
}
