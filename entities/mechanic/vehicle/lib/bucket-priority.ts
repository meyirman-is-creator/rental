import type { VehicleBucket } from "./vehicle-status-bucket";

export const BUCKET_PRIORITY: Record<VehicleBucket, number> = {
  inspection: 0,
  delivery: 1,
  rental: 2,
  free: 3,
  occupied: 4,
};
