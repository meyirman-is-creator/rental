export interface MyCarTimer {
  minutes: number;
  seconds: number;
  total_seconds: number;
}

export interface MyCarPeriod {
  from: string;
  to: string;
}

export interface MyCar {
  id: string;
  name: string;
  brand: string;
  plate_number: string;
  body_type: string | null;
  auto_class: string | null;
  year: number | null;
  color: string | null;
  photos: string[];
  status: string | null;
  price_per_minute: number | null;
  price_per_hour: number | null;
  price_per_day: number | null;
  latitude: number | null;
  longitude: number | null;
  fuel_level: number | null;
  timer: MyCarTimer;
  availability_percentage: number;
  period: MyCarPeriod;
}

export interface MyCarsFilters {
  body_types: string[];
  auto_classes: string[];
  brands: string[];
}

export interface MyCarsResponse {
  cars: MyCar[];
  filters: MyCarsFilters;
}
