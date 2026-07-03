// Статус осмотра из V2 list эндпоинта — алиас `InspectionPublicStatus`
// из shared/types (единый источник правды по 4 каноническим значениям).
import type { InspectionPublicStatus } from "@/entities/mechanic/inspection/shared/types/common";
export type MechanicInspectionStatus = InspectionPublicStatus;

import type { MechanicInspectionCarBase } from "@/entities/mechanic/inspection/shared/types/car";
// Историческое имя `MechanicInspectionCar` = `MechanicInspectionCarBase`.
// Оставлен как алиас, чтобы не менять API list/model.
export type MechanicInspectionCar = MechanicInspectionCarBase;

export interface MechanicInspectionListItem {
  id: string;
  car: MechanicInspectionCar;
  status: MechanicInspectionStatus;
  started_at: string | null;
  finished_at: string | null;
  duration_minutes: number;
  comment: string | null;
  photos_before_count: number;
  photos_after_count: number;
}

export interface MechanicInspectionMonthOption {
  year: number;
  month: number;
  label_key: string;
  is_current: boolean;
  has_data: boolean;
  inspections_count: number;
  completed_count: number;
}

export interface MechanicInspectionsMonthsResponse {
  months: MechanicInspectionMonthOption[];
  default_selection: MechanicInspectionMonthOption;
}

export interface MechanicInspectionMonthStats {
  year: number;
  month: number;
  inspections_count: number;
  completed_count: number;
  in_progress_count: number;
  total_minutes: number;
}

export interface MechanicInspectionsListResponse {
  selected: MechanicInspectionMonthStats;
  inspections: MechanicInspectionListItem[];
}
