export interface ClientTripVehicle {
  id: string;
  name: string;
  brand: string;
  plate_number: string | null;
  year: number | null;
  color: string | null;
  auto_class: string | null;
  body_type: string | null;
  cover_photo: string | null;
}

export interface ClientMonthOption {
  year: number;
  month: number;
  label_key: string;
  is_current: boolean;
  has_data: boolean;
  trips_count: number;
  spent_preview: number;
}

export interface ClientTripsMonthsResponse {
  months: ClientMonthOption[];
  default_selection: ClientMonthOption;
}

export interface ClientMonthStats {
  year: number;
  month: number;
  trips_count: number;
  spent_minutes: number;
  total_spent: number;
}

export interface ClientTripItem {
  id: string;
  vehicle: ClientTripVehicle;
  reservation_time: string | null;
  start_time: string | null;
  end_time: string | null;
  duration_minutes: number;
  rental_type: string;
  total_price: number;
  fuel_fee: number;
  with_driver: boolean;
  rating: number | null;
}

export interface ClientTripsListResponse {
  selected: ClientMonthStats;
  trips: ClientTripItem[];
}
