import { authGetJson } from "@/entities/auth/session";
import { getRestApiOrigin } from "@/shared/network";
import type {
  InspectionOverview,
  InspectionOverviewLastRental,
  InspectionOverviewLastRenter,
  InspectionOverviewStatus,
} from "../model/types";

/* eslint-disable @typescript-eslint/no-explicit-any */

// GET /api/v2/mechanic-inspections/{id}/overview
// Один агрегированный запрос для overview-страницы. Маппит snake_case
// ответа бэка в camelCase, защищается от мягких форматов (string vs
// null, число vs строка) и нормализует enum статуса.
export async function getInspectionOverview(
  rentalId: string,
): Promise<InspectionOverview> {
  const url = `${getRestApiOrigin()}/api/v2/mechanic-inspections/${encodeURIComponent(
    rentalId,
  )}/overview`;
  const raw = await authGetJson<Record<string, any>>(url);

  return {
    rentalId: String(raw?.rental_id ?? rentalId),
    status: normalizeStatus(raw?.status),
    nextStep: str(raw?.next_step),
    car: {
      id: String(raw?.car?.id ?? ""),
      name: String(raw?.car?.name ?? ""),
      plateNumber: str(raw?.car?.plate_number),
      photos: toStringArray(raw?.car?.photos),
      year:
        typeof raw?.car?.year === "number" && Number.isFinite(raw.car.year)
          ? raw.car.year
          : null,
      bodyType: str(raw?.car?.body_type),
      vin: str(raw?.car?.vin),
      color: str(raw?.car?.color),
      insurancePolicyNumber: str(raw?.car?.insurance_policy_number),
    },
    coords:
      raw?.coords && typeof raw.coords.latitude === "number"
        ? {
            latitude: Number(raw.coords.latitude),
            longitude: Number(raw.coords.longitude),
          }
        : null,
    lastRenter: mapRenter(raw?.last_renter ?? null),
    lastRental: mapRental(raw?.last_rental ?? null),
    acceptedAt: str(raw?.accepted_at),
    startedAt: str(raw?.started_at),
    inspectionLimitSeconds:
      typeof raw?.inspection_limit_seconds === "number" &&
      Number.isFinite(raw.inspection_limit_seconds)
        ? raw.inspection_limit_seconds
        : 5400,
    mechanicPhotosBefore: toStringArray(raw?.mechanic_photos_before),
    mechanicPhotosAfter: toStringArray(raw?.mechanic_photos_after),
  };
}

function mapRenter(
  raw: Record<string, any> | null,
): InspectionOverviewLastRenter | null {
  if (!raw || typeof raw.id !== "string") return null;
  return {
    id: raw.id,
    firstName: str(raw.first_name),
    lastName: str(raw.last_name),
    middleName: str(raw.middle_name),
    phoneNumber: str(raw.phone_number),
    selfieUrl: str(raw.selfie_url),
    tariff: str(raw.tariff),
    digitalSignature: str(raw.digital_signature),
  };
}

function mapRental(
  raw: Record<string, any> | null,
): InspectionOverviewLastRental | null {
  if (!raw) return null;
  return {
    endAt: str(raw.end_at),
    rating:
      typeof raw.rating === "number" && Number.isFinite(raw.rating)
        ? raw.rating
        : null,
    reviewComment: str(raw.review_comment),
    photosBefore: toStringArray(raw.photos_before),
    photosAfter: toStringArray(raw.photos_after),
  };
}

function normalizeStatus(v: unknown): InspectionOverviewStatus {
  const s = String(v ?? "").toUpperCase();
  // Бэк V2 теперь канонизирует статус (`inspection_public_status`):
  // активный осмотр = IN_USE. Legacy-вход IN_PROGRESS/SERVICE сворачиваем
  // тут же — старые ответы из кэша/прокси не сломают UI.
  if (s === "IN_USE" || s === "COMPLETED" || s === "CANCELLED") return s;
  if (s === "IN_PROGRESS" || s === "SERVICE") return "IN_USE";
  return "PENDING";
}

function str(v: unknown): string | null {
  return typeof v === "string" && v.length > 0 ? v : null;
}

function toStringArray(v: unknown): string[] {
  if (!Array.isArray(v)) return [];
  return v.filter((x): x is string => typeof x === "string");
}
