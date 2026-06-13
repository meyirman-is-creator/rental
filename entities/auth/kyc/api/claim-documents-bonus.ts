import { getRestApiOrigin } from "@/shared/network";
import { authPostEmpty, authPostJson } from "../../session/api/auth-http";

export type ClaimDocumentsBonusReason =
  | "ok"
  | "already_granted"
  | "window_expired"
  | "error";

export interface ClaimDocumentsBonusResponse {
  granted: boolean;
  amount: number;
  ttlHours: number;
  reason: ClaimDocumentsBonusReason;
}

interface ClaimDocumentsBonusRaw {
  granted: boolean;
  amount: number;
  ttl_hours: number;
  reason?: string;
}

const ENDPOINT = "/api/v2/auth/claim_documents_bonus";

function normalizeReason(raw: string | undefined): ClaimDocumentsBonusReason {
  return raw === "ok" ||
    raw === "already_granted" ||
    raw === "window_expired" ||
    raw === "error"
    ? raw
    : "error";
}

/**
 * Запросить выдачу бонуса за загрузку документов в первые 24 ч.
 * Idempotent: повторный вызов вернёт `granted=false` + конкретный `reason`.
 */
export async function claimDocumentsBonus(): Promise<ClaimDocumentsBonusResponse> {
  const raw = await authPostJson<ClaimDocumentsBonusRaw>(
    `${getRestApiOrigin()}${ENDPOINT}`,
  );
  return {
    granted: raw.granted,
    amount: raw.amount,
    ttlHours: raw.ttl_hours,
    reason: normalizeReason(raw.reason),
  };
}

/** На случай если ответ не нужен — обёртка fire-and-forget. */
export async function claimDocumentsBonusSilent(): Promise<void> {
  try {
    await authPostEmpty(`${getRestApiOrigin()}${ENDPOINT}`);
  } catch {
    // ignore — кнопка должна вести дальше даже если бонус не выдан
  }
}
