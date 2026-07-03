import type { MechanicInspectionStatus } from "./types";

export type { MechanicInspectionStatus };

import type { MechanicInspectionCarBase } from "@/entities/mechanic/inspection/shared/types/car";
// Detail расширяет базу (list-shape) техпаспортом и полной галереей.
export interface MechanicInspectionDetailCar extends MechanicInspectionCarBase {
  year: number | null;
  body_type: string | null;
  vin: string | null;
  photos: string[];
}

export interface MechanicInspectionDetailClient {
  id: string;
  first_name: string | null;
  last_name: string | null;
  phone_number: string | null;
}

export interface MechanicInspectionDetailTiming {
  started_at: string | null;
  finished_at: string | null;
  duration_minutes: number;
}

export interface MechanicInspectionDetailPhotos {
  mechanic_before: string[];
  mechanic_after: string[];
}

export interface MechanicInspectionDetailRoutePreview {
  start_latitude: number | null;
  start_longitude: number | null;
  end_latitude: number | null;
  end_longitude: number | null;
  duration_over_24h: boolean;
  has_route: boolean;
}

import type { InspectionContractType } from "@/entities/mechanic/inspection/shared/types/contract";
export type MechanicInspectionContractType = InspectionContractType;

export interface MechanicInspectionContractInfo {
  contract_type: MechanicInspectionContractType | string;
  title: string;
  signed: boolean;
  signature_id: string | null;
  signed_at: string | null;
  download_url: string;
  can_download: boolean;
}

export interface MechanicInspectionContracts {
  items: MechanicInspectionContractInfo[];
}

export interface MechanicInspectionDetail {
  id: string;
  status: MechanicInspectionStatus;
  car: MechanicInspectionDetailCar;
  client: MechanicInspectionDetailClient | null;
  timing: MechanicInspectionDetailTiming;
  comment: string | null;
  photos: MechanicInspectionDetailPhotos;
  route_preview: MechanicInspectionDetailRoutePreview;
  contracts: MechanicInspectionContracts;
}

export interface MechanicInspectionRouteCoordinate {
  lat: number;
  lon: number;
  timestamp: number;
  altitude: number;
}

export interface MechanicInspectionRouteDay {
  date: string;
  day_index: number;
  coordinates: MechanicInspectionRouteCoordinate[];
  points_count: number;
}

export interface MechanicInspectionRouteSummary {
  total_points: number;
  days_count: number;
  duration_over_24h: boolean;

  start_latitude: number | null;
  start_longitude: number | null;
  end_latitude: number | null;
  end_longitude: number | null;

  fuel_start: string | null;
  fuel_end: string | null;
}

export interface MechanicInspectionRoute {
  inspection_id: string;
  available: boolean;
  summary: MechanicInspectionRouteSummary;
  days: MechanicInspectionRouteDay[];
}
