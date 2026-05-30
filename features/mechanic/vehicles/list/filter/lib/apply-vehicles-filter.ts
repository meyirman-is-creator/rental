import {
  vehicleBucket,
  type FleetVehicle,
} from "@/entities/mechanic/vehicle";
import type { VehiclesFilter } from "../model/vehicles-filter";

export function applyVehiclesFilter(
  vehicles: FleetVehicle[],
  filter: VehiclesFilter,
): FleetVehicle[] {
  if (filter === "all") return vehicles;
  return vehicles.filter((v) => vehicleBucket(v) === filter);
}
