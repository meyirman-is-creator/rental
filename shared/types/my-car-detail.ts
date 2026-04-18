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

export type RentalTypeKey = "minutes" | "hours" | "days";

export interface TripItem {
  id: string;
  start_time: string | null;
  end_time: string | null;
  duration_minutes: number;
  rental_type: RentalTypeKey | string;
  earnings: number;
  fuel_cost: number | null;
  delivery_cost: number | null;
  is_owner_trip: boolean;
  rating: number | null;
}

export interface MyCarDetailResponse {
  vehicle: MyCarDetailVehicle;
  selected: MonthStats;
  trips: TripItem[];
}
