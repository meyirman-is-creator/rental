import type { FleetRenter, FleetVehicle } from "../model/types";

export function formatVehicleTitle(vehicle: FleetVehicle): string {
  if (vehicle.name && vehicle.name.trim()) return vehicle.name.trim();
  if (vehicle.plateNumber) return vehicle.plateNumber;
  return vehicle.id;
}

export function formatRenterFullName(renter: FleetRenter): string {
  const parts = [renter.lastName, renter.firstName, renter.middleName]
    .map((p) => (p ?? "").trim())
    .filter(Boolean);
  if (parts.length > 0) return parts.join(" ");
  return renter.phoneNumber ?? "";
}

export function formatFuelLevel(level: number | null): string | null {
  if (level == null) return null;
  return `${Math.round(level)}%`;
}

export function formatDeadlineTime(iso: string | null | undefined): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  const today = new Date();
  const sameDay =
    d.getFullYear() === today.getFullYear() &&
    d.getMonth() === today.getMonth() &&
    d.getDate() === today.getDate();
  if (sameDay) return `${hh}:${mm}`;
  const dd = String(d.getDate()).padStart(2, "0");
  const mo = String(d.getMonth() + 1).padStart(2, "0");
  return `${dd}.${mo} ${hh}:${mm}`;
}
