import { authPostJson } from "@/entities/auth/session";
import { getRestApiOrigin } from "@/shared/network";
import type {
  AppFeedbackCreatePayload,
  AppFeedbackResponse,
} from "../model/types";

// POST /api/v2/app-feedback — приём отзыва о приложении.
// Идемпотентен на паре (user, rental_id): повторный POST с тем же
// rental_id вернёт уже созданную запись, не задваивая.
export function submitAppFeedback(
  payload: AppFeedbackCreatePayload,
): Promise<AppFeedbackResponse> {
  return authPostJson<AppFeedbackResponse>(
    `${getRestApiOrigin()}/api/v2/app-feedback/`,
    payload,
  );
}
