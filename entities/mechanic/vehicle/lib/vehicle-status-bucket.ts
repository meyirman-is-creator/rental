import type { FleetVehicle } from "../model/types";

export type VehicleBucket =
  | "inspection"
  | "delivery"
  | "rental"
  | "free"
  | "occupied";

const DELIVERY_STATUSES = new Set([
  "DELIVERING",
  "DELIVERING_IN_PROGRESS",
  "DELIVERY_RESERVED",
]);

const RENTAL_STATUSES = new Set(["IN_USE", "RESERVED", "SCHEDULED"]);

const OCCUPIED_STATUSES = new Set(["OCCUPIED", "OWNER", "SERVICE", "PENDING"]);

export function vehicleBucket(vehicle: FleetVehicle): VehicleBucket {
  if (vehicle.underInspection) return "inspection";
  const status = (vehicle.status ?? "FREE").toUpperCase();
  if (DELIVERY_STATUSES.has(status)) return "delivery";
  if (RENTAL_STATUSES.has(status)) return "rental";
  if (status === "FREE") return "free";
  if (OCCUPIED_STATUSES.has(status)) return "occupied";
  return "occupied";
}
