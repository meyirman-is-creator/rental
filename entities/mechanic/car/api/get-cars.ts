import { authGetJson } from "@/entities/auth/session";
import { getRestApiOrigin } from "@/shared/network";
import type { MechanicCar } from "../model/types";

interface MechanicCarRaw {
  id?: unknown;
  plate?: unknown;
  number?: unknown;
  model?: unknown;
  brand?: unknown;
  vin?: unknown;
  latitude?: unknown;
  longitude?: unknown;
  fuel_level?: unknown;
  mileage?: unknown;
  needs_inspection?: unknown;
  last_inspection_at?: unknown;
  photo_url?: unknown;
}

interface GetMechanicCarsResponse {
  cars?: MechanicCarRaw[];
  vehicles?: MechanicCarRaw[];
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

function mapCar(raw: MechanicCarRaw): MechanicCar {
  return {
    id: str(raw.id) ?? "",
    plate: str(raw.plate ?? raw.number),
    model: str(raw.model),
    brand: str(raw.brand),
    vin: str(raw.vin),
    latitude: numOrNull(raw.latitude),
    longitude: numOrNull(raw.longitude),
    fuelLevel: numOrNull(raw.fuel_level),
    mileage: numOrNull(raw.mileage),
    needsInspection: Boolean(raw.needs_inspection),
    lastInspectionAt: str(raw.last_inspection_at),
    photoUrl: str(raw.photo_url),
  };
}

export async function fetchMechanicCars(): Promise<MechanicCar[]> {
  const origin = getRestApiOrigin();
  try {
    const data = await authGetJson<GetMechanicCarsResponse>(
      `${origin}/mechanic/cars`,
    );
    const list = data.cars ?? data.vehicles ?? [];
    return list.map(mapCar).filter((c) => c.id !== "");
  } catch {
    return [];
  }
}

export async function fetchMechanicCarById(
  id: string,
): Promise<MechanicCar | null> {
  const origin = getRestApiOrigin();
  try {
    const data = await authGetJson<MechanicCarRaw>(
      `${origin}/mechanic/cars/${encodeURIComponent(id)}`,
    );
    const car = mapCar(data);
    return car.id ? car : null;
  } catch {
    return null;
  }
}
