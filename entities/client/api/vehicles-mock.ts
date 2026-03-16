import type { Car } from "@/shared/types/car";
import carsData from "../mockdata/cars.json";

export function loadMockVehicles(): Car[] {
  return (carsData.vehicles as Car[]).filter(
    (v) => v.latitude != null && v.longitude != null,
  );
}
