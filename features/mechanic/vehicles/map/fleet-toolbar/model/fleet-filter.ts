import type { FleetVehicle } from "@/entities/mechanic/vehicle";
import { vehicleBucket } from "@/entities/mechanic/vehicle";

export type FleetFilter =
  | "all"
  | "inspection"
  | "rental"
  | "delivery"
  | "free";

export const FLEET_FILTERS: FleetFilter[] = [
  "all",
  "inspection",
  "rental",
  "delivery",
  "free",
];

export function applyFleetFilter(
  vehicles: FleetVehicle[],
  filter: FleetFilter,
): FleetVehicle[] {
  if (filter === "all") return vehicles;
  return vehicles.filter((v) => vehicleBucket(v) === filter);
}
