"use client";

import { useEffect, useMemo, useState } from "react";
import type { Car } from "@/entities/client/vehicle";
import type { ClassicTariff } from "./classic.types";
import { computeClassicPricing, type ClassicPricing } from "../lib/compute-classic-pricing";

type Result = {
  hours: number;
  setHours: (n: number) => void;
  minutes: number;
  setMinutes: (n: number) => void;
  days: number;
  setDays: (n: number) => void;
  pricing: ClassicPricing;
};

export function useClassicCalc(car: Car, tariff: ClassicTariff): Result {
  const minHours = Math.max(1, car.hourly_min_hours || 1);
  const [hours, setHoursRaw] = useState(minHours);
  const [minutes, setMinutes] = useState(60);
  const [days, setDays] = useState(1);

  // Бэк отказывает в бронировании < `hourly_min_hours` (Mercedes E63s: 3 ч).
  // Держим минимальную границу и при смене машины/тарифа подтягиваем её.
  useEffect(() => {
    if (tariff === "hour" && hours < minHours) setHoursRaw(minHours);
  }, [tariff, minHours, hours]);

  const setHours = (n: number) => setHoursRaw(Math.max(minHours, n));

  const pricing = useMemo(
    () =>
      computeClassicPricing({
        car,
        tariff,
        hours,
        minutes,
        days,
      }),
    [car, tariff, hours, minutes, days]
  );

  return { hours, setHours, minutes, setMinutes, days, setDays, pricing };
}
