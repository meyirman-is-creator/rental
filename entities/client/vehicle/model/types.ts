export enum CarStatus {
  FREE = "FREE",
  PENDING = "PENDING",
  IN_USE = "IN_USE",
  DELIVERING = "DELIVERING",
  DELIVERING_IN_PROGRESS = "DELIVERING_IN_PROGRESS",
  DELIVERY_RESERVED = "DELIVERY_RESERVED",
  SERVICE = "SERVICE",
  RESERVED = "RESERVED",
  SCHEDULED = "SCHEDULED",
  OWNER = "OWNER",
  OCCUPIED = "OCCUPIED",
}

export enum CarBodyType {
  SEDAN = "SEDAN",
  SUV = "SUV",
  CROSSOVER = "CROSSOVER",
  COUPE = "COUPE",
  HATCHBACK = "HATCHBACK",
  CONVERTIBLE = "CONVERTIBLE",
  WAGON = "WAGON",
  MINIBUS = "MINIBUS",
  ELECTRIC = "ELECTRIC",
}

export enum TransmissionType {
  AUTOMATIC = "automatic",
  MANUAL = "manual",
  VARIATOR = "variator",
  SEMI_AUTOMATIC = "semi_automatic",
}

export enum CarAutoClass {
  A = "A",
  B = "B",
  C = "C",
}

import type { AppShowcaseChauffeurInfo } from "./showcase-types";

export interface Car {
  id: string;
  name: string;
  plate_number: string;
  latitude: number | null;
  longitude: number | null;
  course: number | null;
  fuel_level: number | null;
  price_per_minute: number;
  price_per_hour: number;
  price_per_day: number;
  minutes_tariff_enabled: boolean;
  hourly_tariff_enabled: boolean;
  hourly_min_hours: number;
  engine_volume: number | null;
  year: number;
  drive_type: number | null;
  transmission_type: TransmissionType | null;
  body_type: CarBodyType | string;
  auto_class: CarAutoClass | null;
  photos: string[];
  owner_id: string | null;
  current_renter_id: string | null;
  status: CarStatus | string;
  open_price: number;
  owned_car: boolean;
  vin: string | null;
  color: string | null;
  description: string | null;
  rating: number | null;
  chauffeur?: AppShowcaseChauffeurInfo;
  is_new?: boolean;
  rental_deadline?: string | null;
  show_on_client_map?: boolean;
  /** Подписан ли текущий пользователь на уведомление «машина освободилась». */
  is_subscribed?: boolean;
  /**
   * Звук выхлопа (SCRUM-365). Прямой публичный URL. `null` / отсутствует —
   * аудио не загружено, кнопку «послушать выхлоп» скрывать.
   */
  audio_url?: string | null;
}
