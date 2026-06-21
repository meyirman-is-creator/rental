// Контракт с бэком /api/v2/mechanic-inspections.
// NextStep — enum-граница: переименование шага на бэке должно ронять
// сборку фронта (несуществующий ключ STEP_REGISTRY), а не падать в проде.

// Публичный статус осмотра. Бэк (V2) канонизирует все варианты в эти 4
// значения через `inspection_public_status` (см. azv_motors_backend_v2/
// app/api_v2/mechanic_inspections/pipeline.py). До v3 бэк отдавал IN_USE из
// /state и IN_PROGRESS из /overview/list — теперь везде один и тот же
// статус, фронт может строить роутер прямо по этому полю.
export type InspectionStatus =
  | "PENDING"
  | "IN_USE"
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
  // Обязательный гайд «Завершение аренды» — после фото салона и до
  // фото кузова. POST /guide/ack пишет timestamp в БД и шлёт
  // close_locks (двери закрываются перед съёмкой кузова снаружи).
  | "guide.read"
  | "photos.after.exterior"
  | "contract.return"
  | "complete";

export interface ChecklistCountEntry {
  have: number;
  need: number;
  ok: boolean;
  /** Имена снятых ракурсов. Непусто только для slot-категорий
   * (before_exterior, before_damage_exterior, after_exterior,
   * after_damage_exterior). Для остальных — пустой массив. */
  slots: string[];
}

export interface ChecklistFlagEntry {
  ok: boolean;
}

export interface InspectionChecklist {
  contract_main: ChecklistFlagEntry;
  before_selfie: ChecklistCountEntry;
  before_exterior: ChecklistCountEntry;
  before_interior: ChecklistCountEntry;
  before_damage_exterior: ChecklistCountEntry;
  before_damage_interior: ChecklistCountEntry;
  contract_handover: ChecklistFlagEntry;
  after_selfie: ChecklistCountEntry;
  after_interior: ChecklistCountEntry;
  /** Прочтение шага «Завершение аренды» — обязательный гайд между
   *  фото салона и фото кузова. Источник правды: бэковое
   *  `mechanic_inspection_guide_read_at`. */
  guide_read: ChecklistFlagEntry;
  after_exterior: ChecklistCountEntry;
  after_damage_exterior: ChecklistCountEntry;
  after_damage_interior: ChecklistCountEntry;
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
export type PhotoCategory =
  | "selfie"
  | "exterior"
  | "interior"
  | "damage_exterior"
  | "damage_interior";

export interface InspectionTelemetry {
  available: boolean;
  ok: boolean;
  errors: string[];
  error: string | null;

  // Сырые поля состояния машины — отдаются бэком в дополнение к
  // агрегированным `ok/errors`. Фронт `complete-step` рисует по ним
  // карточку «Состояние машины» (см. widgets/.../vehicle-state).
  // null = нет данных (available=false / bypass / fetch failed).
  is_engine_on: boolean | null;
  is_ignition_on: boolean | null;
  is_hood_open: boolean | null;

  front_right_door_open: boolean | null;
  front_left_door_open: boolean | null;
  rear_left_door_open: boolean | null;
  rear_right_door_open: boolean | null;

  front_right_door_locked: boolean | null;
  front_left_door_locked: boolean | null;
  rear_left_door_locked: boolean | null;
  rear_right_door_locked: boolean | null;
  central_locks_locked: boolean | null;

  front_left_window_closed: boolean | null;
  front_right_window_closed: boolean | null;
  rear_left_window_closed: boolean | null;
  rear_right_window_closed: boolean | null;

  is_trunk_open: boolean | null;
  is_handbrake_on: boolean | null;
  are_lights_on: boolean | null;
  is_light_auto_mode_on: boolean | null;
}

export interface PatchPhotosResult {
  rental_id: string;
  phase: PhotoPhase;
  category: PhotoCategory;
  uploaded: number;
  command_sent: string | null;
  state: InspectionState;
}

// Канон пульта механика. Лейблы на фронте != имена команд:
//   "Открыть замки" → open_locks  (одиночный `open`)
//   "Закрыть замки" → close_locks (одиночный `close`, требует confirm)
//   "Показать ключ" → give_key    (одиночный `give_key`)
//   "Забрать ключ"  → take_key    (одиночный `take_key`)
// Бэк маппит каждую в атомарную Celery-таску, никаких серверных
// последовательностей. Legacy-имена `open_doors`/`lock` бэк всё ещё
// принимает (alias на open_locks/close_locks), но новый фронт их не шлёт.
export type ManualCommand =
  | "open_locks"
  | "close_locks"
  | "give_key"
  | "take_key";
