import type {
  FleetDeliveryInfo,
  FleetInspection,
  FleetInspector,
  FleetRenter,
  FleetSnapshot,
  FleetVehicle,
  LastRental,
  RentalProjection,
  StatusLabelKey,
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

function bool(v: unknown): boolean {
  return v === true || v === "true" || v === 1;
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

interface InspectorRaw {
  id?: unknown;
  first_name?: unknown;
  last_name?: unknown;
  middle_name?: unknown;
  phone_number?: unknown;
  selfie_url?: unknown;
}

function mapInspector(raw: InspectorRaw | null | undefined): FleetInspector | null {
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
  };
}

interface InspectionRaw {
  rental_id?: unknown;
  inspector_id?: unknown;
  inspector_name?: unknown;
  inspector?: InspectorRaw | null;
  inspection_status?: unknown;
  started_at?: unknown;
  elapsed_seconds?: unknown;
  max_seconds?: unknown;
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
    inspector: mapInspector(raw.inspector ?? null),
    inspectionStatus: str(raw.inspection_status) ?? "PENDING",
    startedAt: str(raw.started_at),
    elapsedSeconds: num(raw.elapsed_seconds),
    maxSeconds: num(raw.max_seconds),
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
  start_time?: unknown;
  photos_before?: unknown;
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
    startTime: str(raw.start_time),
    photosBefore: parsePhotos(raw.photos_before),
    photosAfter: parsePhotos(raw.photos_after),
  };
}

interface RentalProjectionRaw {
  rental_type?: unknown;
  time_zone?: unknown;
  package_end_at?: unknown;
  effective_rental_end_at?: unknown;
  minutes_remaining_on_balance?: unknown;
  in_overtime?: unknown;
  approximate?: unknown;
  estimated_balance_exhaustion_at?: unknown;
}

function mapRentalProjection(
  raw: RentalProjectionRaw | null | undefined,
): RentalProjection | null {
  if (!raw) return null;
  return {
    rentalType: str(raw.rental_type),
    timeZone: str(raw.time_zone),
    packageEndAt: str(raw.package_end_at),
    effectiveRentalEndAt: str(raw.effective_rental_end_at),
    minutesRemainingOnBalance: num(raw.minutes_remaining_on_balance),
    inOvertime: bool(raw.in_overtime),
    approximate: bool(raw.approximate),
    estimatedBalanceExhaustionAt: str(raw.estimated_balance_exhaustion_at),
  };
}

interface LastRentalRaw {
  end_at?: unknown;
  rental_type?: unknown;
  photos_before?: unknown;
  photos_after?: unknown;
  rating?: unknown;
  review_comment?: unknown;
}

function mapLastRental(raw: LastRentalRaw | null | undefined): LastRental | null {
  if (!raw) return null;
  return {
    endAt: str(raw.end_at),
    rentalType: str(raw.rental_type),
    photosBefore: parsePhotos(raw.photos_before),
    photosAfter: parsePhotos(raw.photos_after),
    rating: num(raw.rating),
    reviewComment: str(raw.review_comment),
  };
}

interface DeliveryRaw {
  rental_id?: unknown;
  coordinates?: { latitude?: unknown; longitude?: unknown } | null;
  ordered_at?: unknown;
  waiting_minutes?: unknown;
  assigned_to_mechanic?: unknown;
}

function mapDelivery(
  raw: DeliveryRaw | null | undefined,
): FleetDeliveryInfo | null {
  if (!raw) return null;
  const rentalId = str(raw.rental_id);
  if (!rentalId) return null;
  let coordinates: FleetDeliveryInfo["coordinates"] = null;
  if (raw.coordinates) {
    const lat = num(raw.coordinates.latitude);
    const lng = num(raw.coordinates.longitude);
    if (lat != null && lng != null) {
      coordinates = { latitude: lat, longitude: lng };
    }
  }
  return {
    rentalId,
    coordinates,
    orderedAt: str(raw.ordered_at),
    waitingMinutes: num(raw.waiting_minutes),
    assignedToMechanic: bool(raw.assigned_to_mechanic),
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
  audio_url?: unknown;
  open_price?: unknown;
  fleet_group?: unknown;
  status_label?: unknown;
  status_label_key?: unknown;
  under_inspection?: unknown;
  inspection?: InspectionRaw | null;
  current_renter_details?: RenterRaw | null;
  current_owner_details?: RenterRaw | null;
  rental_projection?: RentalProjectionRaw | null;
  last_renter?: RenterRaw | null;
  last_rental?: LastRentalRaw | null;
  rental_id?: unknown;
  delivery?: DeliveryRaw | null;
}

function mapVehicle(raw: VehicleRaw): FleetVehicle | null {
  const id = str(raw.id);
  if (!id) return null;
  const fleetGroupRaw = str(raw.fleet_group);
  const fleetGroup = fleetGroupRaw === "inspection" ? "inspection" : "fleet";
  const slk = str(raw.status_label_key);
  const statusLabelKey: StatusLabelKey | null =
    slk === "requires_inspection" || slk === "in_inspection" ? slk : null;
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
    audioUrl: str(raw.audio_url),
    openPrice: num(raw.open_price) ?? 0,
    fleetGroup,
    statusLabel: str(raw.status_label),
    statusLabelKey,
    underInspection: Boolean(raw.under_inspection),
    inspection: mapInspection(raw.inspection ?? null),
    currentRenterDetails: mapRenter(raw.current_renter_details ?? null),
    currentOwnerDetails: mapRenter(raw.current_owner_details ?? null),
    rentalProjection: mapRentalProjection(raw.rental_projection ?? null),
    lastRenter: mapRenter(raw.last_renter ?? null),
    lastRental: mapLastRental(raw.last_rental ?? null),
    rentalId: str(raw.rental_id),
    delivery: mapDelivery(raw.delivery ?? null),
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
