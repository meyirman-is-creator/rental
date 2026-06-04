import {
  vehicleBucket,
  type FleetVehicle,
  type NearestCandidate,
} from "@/entities/mechanic/vehicle";
import type { FindStatus } from "./candidate-status";

export function pickCandidates(
  vehicles: FleetVehicle[],
  status: FindStatus,
): NearestCandidate[] {
  return vehicles
    .filter((v) => {
      if (v.latitude == null || v.longitude == null) return false;
      const bucket = vehicleBucket(v);
      if (status === "inspection") return bucket === "inspection";
      if (status === "rental") return bucket === "rental";
      return bucket === "free";
    })
    .map<NearestCandidate>((v) => ({
      id: v.id,
      coord: [v.longitude as number, v.latitude as number],
    }));
}
