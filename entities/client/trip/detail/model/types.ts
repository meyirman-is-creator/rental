export type ClientTripRentalTypeKey = "minutes" | "hours" | "days";

export interface ClientTripDetailVehicle {
  id: string;
  name: string;
  plate_number: string;
  cover_photo: string | null;
}

export interface ClientTripDetailPhotoGroup {
  photos: string[];
}

export interface ClientTripDetailPhotos {
  client_before: ClientTripDetailPhotoGroup;
  client_after: ClientTripDetailPhotoGroup;
}

export interface ClientTripDetailRoutePreview {
  start_latitude: number | null;
  start_longitude: number | null;
  end_latitude: number | null;
  end_longitude: number | null;
  duration_over_24h: boolean;
  has_route: boolean;
}

export type ClientTripDetailActionType =
  | "open_vehicle"
  | "close_vehicle"
  | "give_key"
  | "take_key"
  | "lock_engine"
  | "unlock_engine";

export interface ClientTripDetailActionItem {
  type: ClientTripDetailActionType | string;
  status: "success" | "failed" | "pending" | string;
  at: string;
}

export interface ClientTripCarTariff {
  price_per_minute: number;
  price_per_hour: number;
  price_per_day: number;
}

export interface ClientTripTiming {
  reservation_time: string | null;
  start_time: string | null;
  end_time: string | null;
  duration_minutes: number;
  rental_type: string;
  duration_booked: number | null;
  duration_booked_unit: string;
  actual_days_equivalent: number;
}

export interface ClientTripPricingBreakdown {
  base_price: number | null;
  open_fee: number | null;
  delivery_fee: number | null;
  waiting_fee: number | null;
  overtime_fee: number | null;
  distance_fee: number | null;
  driver_fee: number | null;
  rebooking_fee: number | null;
  delivery_penalty_fee: number | null;
  fuel_fee: number;
  subtotal_without_fuel: number;
  total_price: number;
  already_payed: number | null;
}

export interface ClientTripFuelDetail {
  fuel_before: number | null;
  fuel_after: number | null;
  fuel_after_main_tariff: number | null;
  fuel_fee: number;
}

export interface ClientTripMileageDetail {
  mileage_before: number | null;
  mileage_after: number | null;
  driven_km: number | null;
}

export interface ClientTripWalletTransaction {
  id: string;
  at: string;
  transaction_type: string;
  description: string | null;
  amount: number;
  balance_before: number;
  balance_after: number;
}

export interface ClientTripDetail {
  id: string;
  vehicle: ClientTripDetailVehicle;

  reservation_time: string | null;
  start_time: string | null;
  end_time: string | null;
  duration_minutes: number;

  rental_type: ClientTripRentalTypeKey | string;
  total_price: number;
  fuel_fee: number;
  delivery_fee: number;
  with_driver: boolean;
  rating: number | null;
  review_comment: string | null;

  car_tariff: ClientTripCarTariff;
  timing: ClientTripTiming;
  pricing_breakdown: ClientTripPricingBreakdown;
  fuel: ClientTripFuelDetail;
  mileage: ClientTripMileageDetail;
  wallet_transactions: ClientTripWalletTransaction[];

  photos: ClientTripDetailPhotos;
  route_preview: ClientTripDetailRoutePreview;
  action_history: ClientTripDetailActionItem[];
}

export interface ClientTripRouteCoordinate {
  lat: number;
  lon: number;
  timestamp: number;
  altitude: number;
}

export interface ClientTripRouteDay {
  date: string;
  day_index: number;
  coordinates: ClientTripRouteCoordinate[];
  points_count: number;
}

export interface ClientTripRouteSummary {
  total_points: number;
  days_count: number;
  duration_over_24h: boolean;

  start_latitude: number | null;
  start_longitude: number | null;
  end_latitude: number | null;
  end_longitude: number | null;

  fuel_start: string | null;
  fuel_end: string | null;
}

export interface ClientTripRoute {
  trip_id: string;
  available: boolean;
  summary: ClientTripRouteSummary;
  days: ClientTripRouteDay[];
}
