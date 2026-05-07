import { authGetJson } from "@/entities/auth/session";
import { getRestApiOrigin } from "@/shared/network";
import type { DeliveryItem, DeliveryStatus } from "../model/types";

interface DeliveryItemRaw {
  id?: unknown;
  car_id?: unknown;
  car_plate?: unknown;
  car_model?: unknown;
  from_address?: unknown;
  to_address?: unknown;
  from_latitude?: unknown;
  from_longitude?: unknown;
  to_latitude?: unknown;
  to_longitude?: unknown;
  distance_km?: unknown;
  eta_minutes?: unknown;
  status?: unknown;
  created_at?: unknown;
  updated_at?: unknown;
}

interface GetDeliveryItemsResponse {
  items?: DeliveryItemRaw[];
  deliveries?: DeliveryItemRaw[];
}

function str(v: unknown): string | null {
  if (v == null) return null;
  return typeof v === "string" ? v : String(v);
}

function numOrNull(v: unknown): number | null {
  if (v == null) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

function statusFromRaw(v: unknown): DeliveryStatus {
  const s = String(v ?? "").toUpperCase();
  if (s === "IN_PROGRESS" || s === "DELIVERED" || s === "PENDING") {
    return s as DeliveryStatus;
  }
  return "PENDING";
}

function mapItem(raw: DeliveryItemRaw): DeliveryItem {
  return {
    id: str(raw.id) ?? "",
    carId: str(raw.car_id),
    carPlate: str(raw.car_plate),
    carModel: str(raw.car_model),
    fromAddress: str(raw.from_address),
    toAddress: str(raw.to_address),
    fromLat: numOrNull(raw.from_latitude),
    fromLng: numOrNull(raw.from_longitude),
    toLat: numOrNull(raw.to_latitude),
    toLng: numOrNull(raw.to_longitude),
    distanceKm: numOrNull(raw.distance_km),
    etaMinutes: numOrNull(raw.eta_minutes),
    status: statusFromRaw(raw.status),
    createdAt: str(raw.created_at),
    updatedAt: str(raw.updated_at),
  };
}

export async function fetchDeliveryItems(): Promise<DeliveryItem[]> {
  const origin = getRestApiOrigin();
  try {
    const data = await authGetJson<GetDeliveryItemsResponse>(
      `${origin}/mechanic/delivery/items`,
    );
    const list = data.items ?? data.deliveries ?? [];
    return list.map(mapItem).filter((item) => item.id !== "");
  } catch {
    return [];
  }
}
