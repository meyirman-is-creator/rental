import { authGetJson } from "@/entities/auth/session";
import { getRestApiOrigin } from "@/shared/network";
import type {
  InspectionItem,
  InspectionPhoto,
  InspectionStatus,
} from "../model/inspections-slice-types";

interface InspectionPhotoRaw {
  url?: unknown;
  label?: unknown;
}

interface InspectionRaw {
  id?: unknown;
  car_id?: unknown;
  car_plate?: unknown;
  car_model?: unknown;
  status?: unknown;
  comment?: unknown;
  photos?: InspectionPhotoRaw[];
  started_at?: unknown;
  finished_at?: unknown;
}

interface GetInspectionsResponse {
  items?: InspectionRaw[];
  inspections?: InspectionRaw[];
}

function str(v: unknown): string | null {
  if (v == null) return null;
  return typeof v === "string" ? v : String(v);
}

function statusFromRaw(v: unknown): InspectionStatus {
  const s = String(v ?? "").toUpperCase();
  if (s === "IN_PROGRESS" || s === "COMPLETED" || s === "PENDING") {
    return s as InspectionStatus;
  }
  return "PENDING";
}

function mapPhoto(raw: InspectionPhotoRaw): InspectionPhoto | null {
  const url = str(raw.url);
  if (!url) return null;
  return { url, label: str(raw.label) };
}

function mapInspection(raw: InspectionRaw): InspectionItem {
  return {
    id: str(raw.id) ?? "",
    carId: str(raw.car_id),
    carPlate: str(raw.car_plate),
    carModel: str(raw.car_model),
    status: statusFromRaw(raw.status),
    comment: str(raw.comment),
    photos: (raw.photos ?? [])
      .map(mapPhoto)
      .filter((p): p is InspectionPhoto => p !== null),
    startedAt: str(raw.started_at),
    finishedAt: str(raw.finished_at),
  };
}

export async function fetchInspections(): Promise<InspectionItem[]> {
  const origin = getRestApiOrigin();
  try {
    const data = await authGetJson<GetInspectionsResponse>(
      `${origin}/mechanic/inspections`,
    );
    const list = data.items ?? data.inspections ?? [];
    return list.map(mapInspection).filter((it) => it.id !== "");
  } catch {
    return [];
  }
}

export async function fetchInspectionById(
  id: string,
): Promise<InspectionItem | null> {
  const origin = getRestApiOrigin();
  try {
    const data = await authGetJson<InspectionRaw>(
      `${origin}/mechanic/inspections/${encodeURIComponent(id)}`,
    );
    const item = mapInspection(data);
    return item.id ? item : null;
  } catch {
    return null;
  }
}
