import type { TripItem } from "../../trip-detail/model/types";

export interface MyCarDetailVehicle {
  id: string;
  name: string;
  brand: string;
  plate_number: string;
  year: number | null;
  color: string | null;
  auto_class: string | null;
  body_type: string | null;
  cover_photo: string | null;
}

export interface MonthOption {
  year: number;
  month: number;
  label_key: string;
  is_current: boolean;
  has_data: boolean;
  trips_count: number;
  earnings_preview: number;
}

export interface MyCarMonthsResponse {
  vehicle: MyCarDetailVehicle;
  months: MonthOption[];
  default_selection: MonthOption;
}

export interface MonthStats {
  year: number;
  month: number;
  trips_count: number;
  available_minutes: number;
  spent_minutes: number;
  owner_spent_minutes: number;
  earnings: number;
}

export interface MyCarDetailResponse {
  vehicle: MyCarDetailVehicle;
  selected: MonthStats;
  trips: TripItem[];
}

export type { TripItem } from "../../trip-detail/model/types";
