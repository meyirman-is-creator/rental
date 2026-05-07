export type DeliveryStatus = "PENDING" | "IN_PROGRESS" | "DELIVERED";

export interface DeliveryItem {
  id: string;
  carId: string | null;
  carPlate: string | null;
  carModel: string | null;
  fromAddress: string | null;
  toAddress: string | null;
  fromLat: number | null;
  fromLng: number | null;
  toLat: number | null;
  toLng: number | null;
  distanceKm: number | null;
  etaMinutes: number | null;
  status: DeliveryStatus;
  createdAt: string | null;
  updatedAt: string | null;
}
