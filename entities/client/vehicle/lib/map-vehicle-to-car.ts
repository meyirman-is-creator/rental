import type { Car } from "../model/types";

/* eslint-disable @typescript-eslint/no-explicit-any */

const STATUS_MAP: Record<string, string> = {
  AVAILABLE: "FREE",
  BOOKED: "RESERVED",
  IN_USE: "IN_USE",
  DELIVERING: "DELIVERING",
  PENDING: "PENDING",
  SERVICE: "SERVICE",
  MAINTENANCE: "SERVICE",
  OFFLINE: "OFFLINE",
  DECOMMISSIONED: "DECOMMISSIONED",
};

function parsePhotos(photos: unknown): string[] {
  if (Array.isArray(photos)) return photos;
  if (typeof photos === "string") {
    try {
      const parsed = JSON.parse(photos);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
}

export function mapVehicleToCar(v: any): Car {
  return {
    id: String(v.id ?? ""),
    name: `${v.brand ?? ""} ${v.model ?? ""}`.trim() || "Unknown",
    plate_number: v.plateNumber ?? v.plate_number ?? "",
    latitude: v.lat ?? null,
    longitude: v.lon ?? null,
    course: null,
    fuel_level: v.fuelLevel ?? v.fuel_level ?? null,
    price_per_minute: v.pricePerMinute ?? v.price_per_minute ?? 0,
    price_per_hour: v.pricePerHour ?? v.price_per_hour ?? 0,
    price_per_day: v.pricePerDay ?? v.price_per_day ?? 0,
    minutes_tariff_enabled: true,
    hourly_tariff_enabled: true,
    hourly_min_hours: 1,
    engine_volume: v.engineVolume ?? v.engine_volume ?? null,
    year: v.year ?? 0,
    drive_type: v.driveType ?? v.drive_type ?? null,
    transmission_type: v.transmission ?? v.transmission_type ?? null,
    body_type: v.bodyType ?? v.body_type ?? "",
    auto_class: v.autoClass ?? v.auto_class ?? null,
    photos: parsePhotos(v.photos),
    owner_id: v.ownerId ?? v.owner_id ?? null,
    current_renter_id: null,
    status: STATUS_MAP[v.status] ?? v.status ?? "PENDING",
    open_price: v.openFee ?? v.open_fee ?? 0,
    owned_car: false,
    vin: v.vin ?? null,
    color: v.color ?? null,
    description: v.description ?? null,
    rating: v.rating ?? null,
    show_on_client_map: v.show_on_client_map ?? true,
    audio_url: v.audio_url ?? v.audioUrl ?? null,
  };
}
