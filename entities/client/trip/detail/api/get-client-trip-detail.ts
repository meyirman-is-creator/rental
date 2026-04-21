import { authGetJson } from "@/entities/auth/session";
import { getRestApiOrigin } from "@/shared/network";
import type {
  ClientTripCarTariff,
  ClientTripDetail,
  ClientTripFuelDetail,
  ClientTripMileageDetail,
  ClientTripPricingBreakdown,
  ClientTripTiming,
} from "../model/types";

const EMPTY_CAR_TARIFF: ClientTripCarTariff = {
  price_per_minute: 0,
  price_per_hour: 0,
  price_per_day: 0,
};

const EMPTY_TIMING: ClientTripTiming = {
  reservation_time: null,
  start_time: null,
  end_time: null,
  duration_minutes: 0,
  rental_type: "minutes",
  duration_booked: null,
  duration_booked_unit: "minutes",
  actual_days_equivalent: 0,
};

const EMPTY_PRICING: ClientTripPricingBreakdown = {
  base_price: null,
  open_fee: null,
  delivery_fee: null,
  waiting_fee: null,
  overtime_fee: null,
  distance_fee: null,
  driver_fee: null,
  rebooking_fee: null,
  delivery_penalty_fee: null,
  fuel_fee: 0,
  subtotal_without_fuel: 0,
  total_price: 0,
  already_payed: null,
};

const EMPTY_FUEL: ClientTripFuelDetail = {
  fuel_before: null,
  fuel_after: null,
  fuel_after_main_tariff: null,
  fuel_fee: 0,
};

const EMPTY_MILEAGE: ClientTripMileageDetail = {
  mileage_before: null,
  mileage_after: null,
  driven_km: null,
};

/**
 * Бэкенд или кэш могут отдать поездку без новых вложенных блоков — подставляем
 * значения по умолчанию, чтобы UI не падал на undefined.
 */
function normalizeClientTripDetail(raw: ClientTripDetail): ClientTripDetail {
  return {
    ...raw,
    car_tariff: { ...EMPTY_CAR_TARIFF, ...raw.car_tariff },
    timing: { ...EMPTY_TIMING, ...raw.timing },
    pricing_breakdown: { ...EMPTY_PRICING, ...raw.pricing_breakdown },
    fuel: { ...EMPTY_FUEL, ...raw.fuel },
    mileage: { ...EMPTY_MILEAGE, ...raw.mileage },
    wallet_transactions: raw.wallet_transactions ?? [],
  };
}

export async function fetchClientTripDetail(
  tripId: string,
): Promise<ClientTripDetail> {
  const url = `${getRestApiOrigin()}/api/v2/my-trips/${encodeURIComponent(tripId)}`;
  const raw = await authGetJson<ClientTripDetail>(url);
  return normalizeClientTripDetail(raw);
}
