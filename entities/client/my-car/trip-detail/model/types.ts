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
