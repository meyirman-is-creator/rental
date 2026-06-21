import { authGetJson } from "@/entities/auth/session";
import { getRestApiOrigin } from "@/shared/network";
import type {
  InspectionEvent,
  InspectionEventPayload,
} from "../model/types";

/* eslint-disable @typescript-eslint/no-explicit-any */

// GET /api/v2/mechanic-inspections/{id}/events
// Маппит snake_case → camelCase. Сортировка приходит ASC, но мы не
// полагаемся на это: вызывающий хук сам ищет последнее событие по
// createdAt, чтобы не зависеть от поведения бэка.
export async function getInspectionEvents(
  rentalId: string,
): Promise<InspectionEvent[]> {
  const url = `${getRestApiOrigin()}/api/v2/mechanic-inspections/${encodeURIComponent(
    rentalId,
  )}/events`;
  const raw = await authGetJson<Record<string, any>>(url);
  const items = Array.isArray(raw?.items) ? raw.items : [];
  return items.map(mapEvent).filter((e): e is InspectionEvent => e !== null);
}

function mapEvent(raw: any): InspectionEvent | null {
  if (!raw || typeof raw !== "object") return null;
  const id = typeof raw.id === "string" ? raw.id : null;
  const type = typeof raw.type === "string" ? raw.type : null;
  if (!id || !type) return null;
  const payload: InspectionEventPayload =
    raw.payload && typeof raw.payload === "object" ? raw.payload : {};
  return {
    id,
    type,
    actorUserId: typeof raw.actor_user_id === "string" ? raw.actor_user_id : "",
    payload,
    createdAt: typeof raw.created_at === "string" ? raw.created_at : null,
  };
}
