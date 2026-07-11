"use client";

import { useEffect, useState } from "react";
import type { Car } from "@/entities/client/vehicle";
import type { ClassicTariff } from "./classic.types";
import { availableTariffs, defaultTariff } from "./available-tariffs";

// Инициализируем и переключаем тариф, учитывая
// `minutes_tariff_enabled` / `hourly_tariff_enabled` из
// /api/v2/app-showcase/cars. Если текущий тариф стал недоступен
// (например, machine отдал другой набор флагов) — падаем на первый
// доступный из порядка minute → hour → day.
export function useClassicTariff(car: Car) {
  const [tariff, setTariff] = useState<ClassicTariff>(() => defaultTariff(car));

  useEffect(() => {
    const tabs = availableTariffs(car);
    if (!tabs.includes(tariff)) {
      setTariff(tabs[0] ?? "day");
    }
  }, [car, tariff]);

  return [tariff, setTariff] as const;
}
