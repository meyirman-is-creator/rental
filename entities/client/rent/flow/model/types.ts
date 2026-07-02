// Контракт с бэком /api/v2/rent (клиентский rent v2).
// Зеркало архитектуры осмотра механика, но изолировано — никаких импортов
// из entities/mechanic/*. Зачем: разные API, разные шаги, разная семантика
// money. Любое переименование шага на бэке должно ронять сборку фронта
// (несуществующий ключ STEP_REGISTRY), а не падать в проде.

export type RentalStatus =
  | "RESERVED"
  | "IN_USE"
  | "COMPLETED"
  | "CANCELLED";

// `drive` сюда не входит — это не шаг, а отсутствие шага в IN_USE
// (когда `return_started_at == null`). Status-router показывает Drive,
// когда `status === "IN_USE"` && `next_step === null`.
export type RentalNextStep =
  | "contract.main"
  | "photos.before.selfie"
  | "photos.before.exterior"
  | "photos.before.interior"
  | "contract.handover"
  | "start"
  | "photos.after.selfie"
  | "photos.after.interior"
  | "guide.read"
  | "photos.after.exterior"
  | "contract.return"
  | "settle_debt"
  | "complete";

export interface ChecklistCountEntry {
  have: number;
  need: number;
  ok: boolean;
  slots: string[];
}

export interface ChecklistFlagEntry {
  ok: boolean;
}

export interface RentalChecklist {
  contract_main: ChecklistFlagEntry;
  /** Не отдаётся бэком, если is_owner=true. */
  before_selfie?: ChecklistCountEntry;
  before_exterior: ChecklistCountEntry;
  before_interior: ChecklistCountEntry;
  contract_handover: ChecklistFlagEntry;
  /** Не отдаётся бэком, если is_owner=true. */
  after_selfie?: ChecklistCountEntry;
  after_interior: ChecklistCountEntry;
  guide_read: ChecklistFlagEntry;
  after_exterior: ChecklistCountEntry;
  contract_return: ChecklistFlagEntry;
  before_damage_exterior: ChecklistCountEntry;
  before_damage_interior: ChecklistCountEntry;
  after_damage_exterior: ChecklistCountEntry;
  after_damage_interior: ChecklistCountEntry;
  /** Финальный шаг «оценка»: ok=true после POST /complete с rating. */
  complete: ChecklistFlagEntry;
}

export interface RentalMoney {
  breakdown: Record<string, number>;
  final_total: number;
  already_payed: number;
  projected_due: number;
  wallet_balance: number;
  bonus_balance: number;
  effective_balance: number;
  shortfall: number;
  can_complete: boolean;
  block_reason: "negative_balance" | null;
  /** ISO datetime. Появляется только после подписи 7_2. */
  finalized_at: string | null;
}

export interface RentalState {
  rental_id: string;
  car_id: string | null;
  status: RentalStatus;
  /** null при IN_USE = клиент в езде (Drive). null при COMPLETED/CANCELLED = редирект. */
  next_step: RentalNextStep | null;
  checklist: RentalChecklist;
  money: RentalMoney;
  is_owner: boolean;
  /** ISO datetime. null до нажатия «Вернуть машину» в Drive. */
  return_started_at: string | null;
  /** Шаги after-фазы для ProgressHeader. settle_debt включается/исключается
   *  на основании серверного 10-минутного окна. Может отсутствовать у
   *  старых бэков — фронт fallback'ится на дефолтный `AFTER_PHASE_STEPS`. */
  after_phase_steps?: RentalNextStep[];
}

export type ContractType =
  | "rental_main_contract"
  | "appendix_7_1"
  | "appendix_7_2";

export type PhotoPhase = "before" | "after";
export type PhotoCategory =
  | "selfie"
  | "exterior"
  | "interior"
  | "damage_exterior"
  | "damage_interior";

export type RentalType = "minutes" | "hours" | "days";
