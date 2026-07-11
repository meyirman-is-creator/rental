export type ViewerRole = "MECHANIC" | "SECURITY" | "ADMIN" | string;

export type FleetGroup = "inspection" | "fleet";

export type FleetVehicleStatus =
  | "FREE"
  | "PENDING"
  | "IN_USE"
  | "DELIVERING"
  | "DELIVERING_IN_PROGRESS"
  | "DELIVERY_RESERVED"
  | "SERVICE"
  | "RESERVED"
  | "SCHEDULED"
  | "OWNER"
  | "OCCUPIED"
  | string;

export type InspectionStatusRaw = "PENDING" | "IN_USE" | "SERVICE" | string;

export type StatusLabelKey = "requires_inspection" | "in_inspection";

export interface FleetInspector {
  id: string;
  firstName: string | null;
  lastName: string | null;
  middleName: string | null;
  phoneNumber: string | null;
  selfieUrl: string | null;
}

export interface FleetInspection {
  rentalId: string;
  inspectorId: string | null;
  inspectorName: string | null;
  inspector: FleetInspector | null;
  inspectionStatus: InspectionStatusRaw;
  startedAt: string | null;
  elapsedSeconds: number | null;
  maxSeconds: number | null;
  photosBefore: string[];
  photosAfter: string[];
  comment: string | null;
}

export interface FleetRenter {
  id: string;
  firstName: string | null;
  lastName: string | null;
  middleName: string | null;
  phoneNumber: string | null;
  selfieUrl: string | null;
  tariff: string | null;
  rentalId: string | null;
  /** ISO-строка момента старта текущей аренды (нужно для endBlock). */
  startTime: string | null;
  photosBefore: string[];
  photosAfter: string[];
}

export interface RentalProjection {
  rentalType: string | null;
  timeZone: string | null;
  packageEndAt: string | null;
  effectiveRentalEndAt: string | null;
  minutesRemainingOnBalance: number | null;
  inOvertime: boolean;
  approximate: boolean;
  estimatedBalanceExhaustionAt: string | null;
}

export interface LastRental {
  endAt: string | null;
  rentalType: string | null;
  photosBefore: string[];
  photosAfter: string[];
  rating: number | null;
  reviewComment: string | null;
}

export interface DeliveryCoordinates {
  latitude: number;
  longitude: number;
}

export interface FleetDeliveryInfo {
  rentalId: string;
  coordinates: DeliveryCoordinates | null;
  orderedAt: string | null;
  waitingMinutes: number | null;
  assignedToMechanic: boolean;
}

/**
 * @deprecated use RentalProjection instead. Kept for backwards-compat re-export.
 */
export type FleetRentalProjection = RentalProjection;

export interface FleetVehicle {
  id: string;
  name: string;
  plateNumber: string;
  latitude: number | null;
  longitude: number | null;
  course: number | null;
  speed: number | null;
  fuelLevel: number | null;
  status: FleetVehicleStatus;
  photos: string[];
  /** Прямой публичный URL аудио «выхлопа» (SCRUM-365). null — аудио нет. */
  audioUrl: string | null;
  openPrice: number;
  fleetGroup: FleetGroup;
  statusLabel: string | null;
  statusLabelKey: StatusLabelKey | null;
  underInspection: boolean;
  inspection: FleetInspection | null;
  currentRenterDetails: FleetRenter | null;
  currentOwnerDetails: FleetRenter | null;
  rentalProjection: RentalProjection | null;
  lastRenter: FleetRenter | null;
  lastRental: LastRental | null;
  rentalId: string | null;
  delivery: FleetDeliveryInfo | null;
}

export interface FleetSnapshot {
  vehicles: FleetVehicle[];
  total: number;
  viewerRole: ViewerRole;
}

export type DirectionsProfile =
  | "driving-traffic"
  | "driving"
  | "walking"
  | "cycling";

export interface DirectionsResult {
  geometry: GeoJSON.LineString;
  distanceKm: number;
  durationMin: number;
}

export interface NearestCandidate {
  id: string;
  coord: [number, number];
}

export interface RankedVehicle {
  id: string;
  coord: [number, number];
  durationMin: number;
  distanceKm: number;
}

export interface NearestResult {
  ranked: RankedVehicle[];
}
