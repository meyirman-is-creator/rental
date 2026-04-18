"use client";

import React from "react";
import { useTranslations } from "next-intl";
import type { MyCar } from "@/entities/client/my-car/list";
import { MyCarCard } from "@/widgets/client/my-cars/list/card";
import styles from "@/page-layers/client/my-cars/list/ui/client-my-cars-page.module.scss";

export function MyCarsList({ cars }: { cars: MyCar[] }) {
  const t = useTranslations("clientMyCars");

  if (cars.length === 0) {
    return (
      <div className={styles.empty}>
        <p>{t("empty")}</p>
      </div>
    );
  }

  return (
    <div className={styles.list}>
      {cars.map((car) => (
        <MyCarCard key={car.id} car={car} />
      ))}
    </div>
  );
}
