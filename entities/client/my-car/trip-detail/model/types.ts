export type RentalTypeKey = "minutes" | "hours" | "days";

export interface TripItem {
  id: string;
  /** Время бронирования аренды (ISO). */
  reservation_time: string | null;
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

/* ─── Detail page types (v2 /api/v2/my-cars/{carId}/trips/{tripId}) ─── */

export interface TripVehicle {
  id: string;
  name: string;
  plate_number: string;
  cover_photo: string | null;
}

export interface TripPhotoGroup {
  photos: string[];
}

export interface TripPhotos {
  client_before: TripPhotoGroup;
  client_after: TripPhotoGroup;
  mechanic_after_inspection: TripPhotoGroup;
}

export interface TripRoutePreview {
  start_latitude: number | null;
  start_longitude: number | null;
  end_latitude: number | null;
  end_longitude: number | null;
  duration_over_24h: boolean;
  has_route: boolean;
}

export type TripActionType =
  | "open_vehicle"
  | "close_vehicle"
  | "give_key"
  | "take_key"
  | "lock_engine"
  | "unlock_engine";

export interface TripActionItem {
  type: TripActionType | string;
  status: "success" | "failed" | "pending" | string;
  at: string;
}

export interface TripDetail {
  id: string;
  vehicle: TripVehicle;

  reservation_time: string | null;
  start_time: string | null;
  end_time: string | null;
  duration_minutes: number;

  rental_type: RentalTypeKey | string;
  earnings: number;
  fuel_cost: number | null;
  delivery_cost: number | null;
  is_owner_trip: boolean;
  rating: number | null;

  photos: TripPhotos;
  route_preview: TripRoutePreview;
  action_history: TripActionItem[];
}

/* ─── Route endpoint (/trips/{tripId}/route) ─── */

export interface TripRouteCoordinate {
  lat: number;
  lon: number;
  timestamp: number;
  altitude: number;
}

export interface TripRouteDay {
  date: string;
  day_index: number;
  coordinates: TripRouteCoordinate[];
  points_count: number;
}

export interface TripRouteSummary {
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

export interface TripRoute {
  trip_id: string;
  available: boolean;
  summary: TripRouteSummary;
  days: TripRouteDay[];
}
