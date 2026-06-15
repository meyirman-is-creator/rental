// Контракт с бэком /api/v2/mechanic-inspections.
// NextStep — enum-граница: переименование шага на бэке должно ронять
// сборку фронта (несуществующий ключ STEP_REGISTRY), а не падать в проде.

export type InspectionStatus =
  | "PENDING"
  | "IN_USE"
  | "SERVICE"
  | "COMPLETED"
  | "CANCELLED";

export type NextStep =
  | "contract.main"
  | "photos.before.selfie"
  | "photos.before.exterior"
  | "photos.before.interior"
  | "contract.handover"
  | "start"
  | "photos.after.selfie"
  | "photos.after.interior"
  | "photos.after.exterior"
  | "contract.return"
  | "complete";

export interface ChecklistCountEntry {
  have: number;
  need: number;
  ok: boolean;
}

export interface ChecklistFlagEntry {
  ok: boolean;
}

export interface InspectionChecklist {
  contract_main: ChecklistFlagEntry;
  before_selfie: ChecklistCountEntry;
  before_exterior: ChecklistCountEntry;
  before_interior: ChecklistCountEntry;
  contract_handover: ChecklistFlagEntry;
  after_selfie: ChecklistCountEntry;
  after_interior: ChecklistCountEntry;
  after_exterior: ChecklistCountEntry;
  contract_return: ChecklistFlagEntry;
}

export interface InspectionState {
  rental_id: string;
  car_id: string | null;
  status: InspectionStatus;
  checklist: InspectionChecklist;
  next_step: NextStep | null;
}

export type ContractType =
  | "rental_main_contract"
  | "appendix_7_1"
  | "appendix_7_2";

export type PhotoPhase = "before" | "after";
export type PhotoCategory = "selfie" | "exterior" | "interior";

export interface InspectionTelemetry {
  available: boolean;
  ok: boolean;
  errors: string[];
  error: string | null;
}

export interface PatchPhotosResult {
  rental_id: string;
  phase: PhotoPhase;
  category: PhotoCategory;
  uploaded: number;
  command_sent: string | null;
  state: InspectionState;
}

export type ManualCommand = "open_doors" | "give_key" | "lock";
