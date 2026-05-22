export type CarStatusBucket = "free" | "rented" | "occupied";

const RENT_STATUSES = new Set([
  "IN_USE",
  "RESERVED",
  "SCHEDULED",
  "DELIVERING",
  "DELIVERING_IN_PROGRESS",
  "DELIVERY_RESERVED",
]);

const OCCUPIED_STATUSES = new Set([
  "OCCUPIED",
  "OWNER",
  "SERVICE",
  "PENDING",
]);

export function carStatusBucket(
  status: string | null | undefined,
): CarStatusBucket {
  const s = (status ?? "FREE").toUpperCase();
  if (s === "FREE") return "free";
  if (RENT_STATUSES.has(s)) return "rented";
  if (OCCUPIED_STATUSES.has(s)) return "occupied";
  return "occupied";
}

export const BUCKET_PRIORITY: Record<CarStatusBucket, number> = {
  free: 0,
  rented: 1,
  occupied: 2,
};
