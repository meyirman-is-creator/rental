// Контракт с бэком GET /api/v2/rent/{id}/overview и POST /api/v2/rent/calculator.

import type {
  RentalMoney,
  RentalNextStep,
  RentalStatus,
  RentalType,
} from "../../flow/model/types";

export interface RentTariff {
  type: RentalType;
  duration: number | null;
  base_price: number;
  open_fee: number;
  delivery_fee: number;
}

export interface RentCarPrices {
  per_minute: number;
  per_hour: number;
  per_day: number;
  open_fee: number;
  minutes_enabled: boolean;
  hourly_enabled: boolean;
  hourly_min_hours: number;
}

export interface RentCar {
  id: string;
  name: string;
  plate_number: string | null;
  photos: string[];
  year: number | null;
  body_type: string | null;
  vin: string | null;
  color: string | null;
  fuel_level: number | null;
  insurance_policy_number: string | null;
  prices: RentCarPrices | null;
}

export interface RentCoords {
  latitude: number;
  longitude: number;
}

// Один payload для Overview-страницы (RESERVED) и Drive-страницы (IN_USE).
// Status-router использует его, чтобы решить какой экран показать.
export interface RentalOverview {
  status: RentalStatus;
  next_step: RentalNextStep | null;
  is_owner: boolean;
  return_started_at: string | null;
  car: RentCar;
  coords: RentCoords | null;
  tariff: RentTariff;
  started_at: string | null;
  reserved_at: string | null;
  photos_before: string[];
  photos_after: string[];
  money: RentalMoney;
}

export interface CalculatorBody {
  car_id: number | string;
  rental_type: RentalType;
  duration?: number | null;
}

export interface CalculatorResponse {
  tariff: RentTariff;
  /** Сколько спишется на старте (на appendix_7_1). */
  advance: number;
  /** Ориентировочная финальная сумма. 0 для minutes-тарифа. */
  total_estimate: number;
}
