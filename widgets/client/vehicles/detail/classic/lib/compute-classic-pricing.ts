import type { Car } from "@/entities/client/vehicle";
import type { ClassicTariff } from "../model/classic.types";

export const CLASSIC_DEPOSIT = 5000;
export const CLASSIC_FUEL_PER_LITER = 350;
export const CLASSIC_FREE_WAITING_MIN = 15;

export type DayDiscountTier = { minDays: number; percent: number };

export const CLASSIC_DAY_DISCOUNT_TIERS: DayDiscountTier[] = [
  { minDays: 30, percent: 15 },
  { minDays: 7, percent: 10 },
  { minDays: 3, percent: 5 },
];

export function getDayDiscountPercent(days: number): number {
  if (days >= 30) return 15;
  if (days >= 7) return 10;
  if (days >= 3) return 5;
  return 0;
}

export type ClassicPricing = {
  tripBase: number;
  dayDiscountPercent: number;
  dayDiscountAmount: number;
  trip: number;
  deposit: number;
  openPrice: number;
  total: number;
};

export function computeClassicPricing(args: {
  car: Car;
  tariff: ClassicTariff;
  hours: number;
  minutes: number;
  days: number;
}): ClassicPricing {
  const { car, tariff, hours, minutes, days } = args;
  let tripBase = 0;
  if (tariff === "hour") tripBase = hours * car.price_per_hour;
  else if (tariff === "minute") tripBase = minutes * car.price_per_minute;
  else tripBase = days * car.price_per_day;

  const dayDiscountPercent = tariff === "day" ? getDayDiscountPercent(days) : 0;
  const dayDiscountAmount =
    tariff === "day" && dayDiscountPercent > 0
      ? Math.round((tripBase * dayDiscountPercent) / 100)
      : 0;
  const trip = tripBase - dayDiscountAmount;
  // Суточный тариф: старт поездки НЕ входит в стоимость (см. бэк
  // `calc_required_balance` / `compute_advance` для RentalType.DAYS).
  const openPrice = tariff === "day" ? 0 : car.open_price;
  const total = trip + openPrice;

  return {
    tripBase,
    dayDiscountPercent,
    dayDiscountAmount,
    trip,
    deposit: CLASSIC_DEPOSIT,
    openPrice,
    total,
  };
}
