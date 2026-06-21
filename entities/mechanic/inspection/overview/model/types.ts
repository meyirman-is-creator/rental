export interface InspectionOverviewCar {
  id: string;
  name: string;
  plateNumber: string | null;
  photos: string[];
  // Поля для пре-филла HTML-шаблонов договоров на флоу-странице
  // (Приложение 7.1 — acceptance_certificate.html, Приложение 7.2 —
  // return_certificate.html). Бэк отдаёт их в overview-эндпоинте,
  // отдельный запрос на /admin/cars не нужен. null — у машины поле
  // в БД не заполнено; в договоре оставляем место пустым.
  year: number | null;
  bodyType: string | null;
  vin: string | null;
  color: string | null;
  insurancePolicyNumber: string | null;
}

export interface InspectionOverviewCoords {
  latitude: number;
  longitude: number;
}

export interface InspectionOverviewLastRenter {
  id: string;
  firstName: string | null;
  lastName: string | null;
  middleName: string | null;
  phoneNumber: string | null;
  selfieUrl: string | null;
  tariff: string | null;
  /** Цифровая подпись клиента (UUID-формат). Нужна для пре-филла
   *  `${digital_signature}` в HTML-шаблонах договоров. */
  digitalSignature: string | null;
}

export interface InspectionOverviewLastRental {
  endAt: string | null;
  rating: number | null;
  reviewComment: string | null;
  /** Фото клиента ПЕРЕД началом аренды. */
  photosBefore: string[];
  /** Фото клиента ПОСЛЕ возврата аренды. */
  photosAfter: string[];
}

// Бэк V2 канонизировал статус: активный осмотр = IN_USE везде. Раньше
// `/overview` отдавал IN_PROGRESS, а `/state` — IN_USE; теперь /overview,
// /state и /list единообразны (см. `inspection_public_status`).
export type InspectionOverviewStatus =
  | "PENDING"
  | "IN_USE"
  | "COMPLETED"
  | "CANCELLED";

export interface InspectionOverview {
  rentalId: string;
  status: InspectionOverviewStatus;
  /**
   * `next_step` pipeline (тот же, что и в `/state`). null —
   * терминальное состояние.
   */
  nextStep: string | null;
  car: InspectionOverviewCar;
  coords: InspectionOverviewCoords | null;
  lastRenter: InspectionOverviewLastRenter | null;
  lastRental: InspectionOverviewLastRental | null;
  acceptedAt: string | null;
  startedAt: string | null;
  inspectionLimitSeconds: number;
  /** Все URL фото механика для этого осмотра. Категория и slot вшиты
   * в путь (`/mechanic/{phase}/{category}/slot_<name>_<n>__*.jpg`). */
  mechanicPhotosBefore: string[];
  mechanicPhotosAfter: string[];
}
