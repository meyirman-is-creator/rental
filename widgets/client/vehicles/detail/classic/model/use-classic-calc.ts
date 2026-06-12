"use client";

import { useMemo, useState } from "react";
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
  const [hours, setHours] = useState(1);
  const [minutes, setMinutes] = useState(60);
  const [days, setDays] = useState(1);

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
