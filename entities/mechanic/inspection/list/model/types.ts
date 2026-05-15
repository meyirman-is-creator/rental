export type MechanicInspectionStatus =
  | "PENDING"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "CANCELLED";

export interface MechanicInspectionCar {
  id: string;
  name: string;
  plate_number: string | null;
  color: string | null;
  cover_photo: string | null;
}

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
