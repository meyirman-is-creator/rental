import type {
  FleetInspection,
  FleetRenter,
  FleetRentalProjection,
  FleetSnapshot,
  FleetVehicle,
  ViewerRole,
} from "../model/types";

function str(v: unknown): string | null {
  if (v == null) return null;
  return typeof v === "string" ? v : String(v);
}

function num(v: unknown): number | null {
  if (v == null) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

function parsePhotos(v: unknown): string[] {
  if (Array.isArray(v)) {
    return v.filter((p): p is string => typeof p === "string");
  }
  if (typeof v === "string") {
    try {
      const parsed = JSON.parse(v);
      return Array.isArray(parsed)
        ? parsed.filter((p): p is string => typeof p === "string")
        : [];
    } catch {
      return [];
    }
  }
  return [];
}

interface InspectionRaw {
  rental_id?: unknown;
  inspector_id?: unknown;
  inspector_name?: unknown;
  inspection_status?: unknown;
  started_at?: unknown;
  photos_before?: unknown;
  photos_after?: unknown;
  comment?: unknown;
}

function mapInspection(raw: InspectionRaw | null | undefined): FleetInspection | null {
  if (!raw) return null;
  const rentalId = str(raw.rental_id);
  if (!rentalId) return null;
  return {
    rentalId,
    inspectorId: str(raw.inspector_id),
    inspectorName: str(raw.inspector_name),
    inspectionStatus: str(raw.inspection_status) ?? "PENDING",
    startedAt: str(raw.started_at),
    photosBefore: parsePhotos(raw.photos_before),
    photosAfter: parsePhotos(raw.photos_after),
    comment: str(raw.comment),
  };
}

interface RenterRaw {
  id?: unknown;
  first_name?: unknown;
  last_name?: unknown;
  middle_name?: unknown;
  phone_number?: unknown;
  selfie_url?: unknown;
  tariff?: unknown;
  rental_id?: unknown;
  photos_after?: unknown;
}

function mapRenter(raw: RenterRaw | null | undefined): FleetRenter | null {
  if (!raw) return null;
  const id = str(raw.id);
  if (!id) return null;
  return {
    id,
    firstName: str(raw.first_name),
    lastName: str(raw.last_name),
    middleName: str(raw.middle_name),
    phoneNumber: str(raw.phone_number),
    selfieUrl: str(raw.selfie_url),
    tariff: str(raw.tariff),
    rentalId: str(raw.rental_id),
    photosAfter: parsePhotos(raw.photos_after),
  };
}

interface VehicleRaw {
  id?: unknown;
  name?: unknown;
  plate_number?: unknown;
  latitude?: unknown;
  longitude?: unknown;
  course?: unknown;
  speed?: unknown;
  fuel_level?: unknown;
  status?: unknown;
  photos?: unknown;
  open_price?: unknown;
  fleet_group?: unknown;
  status_label?: unknown;
  under_inspection?: unknown;
  inspection?: InspectionRaw | null;
  current_renter_details?: RenterRaw | null;
  rental_projection?: Record<string, unknown> | null;
  rental_id?: unknown;
}

function mapVehicle(raw: VehicleRaw): FleetVehicle | null {
  const id = str(raw.id);
  if (!id) return null;
  const fleetGroupRaw = str(raw.fleet_group);
  const fleetGroup = fleetGroupRaw === "inspection" ? "inspection" : "fleet";
  return {
    id,
    name: str(raw.name) ?? "",
    plateNumber: str(raw.plate_number) ?? "",
    latitude: num(raw.latitude),
    longitude: num(raw.longitude),
    course: num(raw.course),
    speed: num(raw.speed),
    fuelLevel: num(raw.fuel_level),
    status: str(raw.status) ?? "FREE",
    photos: parsePhotos(raw.photos),
    openPrice: num(raw.open_price) ?? 0,
    fleetGroup,
    statusLabel: str(raw.status_label),
    underInspection: Boolean(raw.under_inspection),
    inspection: mapInspection(raw.inspection ?? null),
    currentRenterDetails: mapRenter(raw.current_renter_details ?? null),
    rentalProjection:
      (raw.rental_projection as FleetRentalProjection | null) ?? null,
    rentalId: str(raw.rental_id),
  };
}

interface FleetResponseRaw {
  vehicles?: VehicleRaw[];
  total?: unknown;
  viewer_role?: unknown;
}

export function mapFleetSnapshot(raw: FleetResponseRaw): FleetSnapshot {
  const vehicles: FleetVehicle[] = [];
  for (const item of raw.vehicles ?? []) {
    const v = mapVehicle(item);
    if (v) vehicles.push(v);
  }
  const total = num(raw.total) ?? vehicles.length;
  const viewerRole = (str(raw.viewer_role) ?? "MECHANIC") as ViewerRole;
  return { vehicles, total, viewerRole };
}
