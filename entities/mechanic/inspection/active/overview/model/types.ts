export interface InspectionOverviewCar {
  id: string;
  name: string;
  plateNumber: string | null;
  photos: string[];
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

export type InspectionOverviewStatus =
  | "PENDING"
  | "IN_PROGRESS"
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
