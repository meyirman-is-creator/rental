"use client";

import { useCallback, useState } from "react";
import { useTranslations } from "next-intl";
import { useAppSelector } from "@/shared/lib/hooks";
import {
  selectMechanicCars,
} from "@/entities/mechanic/car";
import { useRefreshMechanicCars } from "@/features/mechanic/cars";
import { useMechanicHeaderTitle } from "@/features/mechanic/shared";
import {
  MechanicCarList,
  type MechanicCarsFilter,
} from "@/widgets/mechanic/cars";
import styles from "./mechanic-cars-page.module.scss";

export function MechanicCarsPage() {
  const t = useTranslations("mechanicCars");
  const cars = useAppSelector(selectMechanicCars);
  const { refresh } = useRefreshMechanicCars();
  const [filter, setFilter] = useState<MechanicCarsFilter>("all");

  useMechanicHeaderTitle(t("title"));

  const handleRetry = useCallback(() => {
    void refresh();
  }, [refresh]);

  return (
    <div className={styles.wrapper}>
      <MechanicCarList
        cars={cars}
        filter={filter}
        onFilterChange={setFilter}
        onRetry={handleRetry}
      />
    </div>
  );
}
