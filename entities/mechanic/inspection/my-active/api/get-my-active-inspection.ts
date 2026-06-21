import { authGetJson } from "@/entities/auth/session";
import { getRestApiOrigin } from "@/shared/network";
import type { MyActiveInspection } from "../model/types";

// GET /api/v2/mechanic-inspections/my-active
// Лёгкий «авто-детект» активного осмотра текущего механика. Сейчас
// бэк может также возвращать обогащённую сводку (photos, last_renter,
// last_rental, accepted_at, …) — на этапе перехода фронт игнорирует
// всё, что не `rental_id`. После сокращения эндпоинта на бэке
// останется только `{rental_id}` — клиент уже сейчас совместим.
//
// Используется:
//   - middleware'ом для редиректа на /mechanic/inspection/{id};
//   - MechanicBottomNav (косвенно через `user.activeInspection.id`).
export async function getMyActiveInspection(): Promise<MyActiveInspection> {
  const url = `${getRestApiOrigin()}/api/v2/mechanic-inspections/my-active`;
  const raw = await authGetJson<{ rental_id?: string | null }>(url);
  return {
    rentalId:
      typeof raw?.rental_id === "string" && raw.rental_id.length > 0
        ? raw.rental_id
        : null,
  };
}
