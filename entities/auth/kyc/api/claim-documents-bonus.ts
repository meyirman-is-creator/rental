import { getRestApiOrigin } from "@/shared/network";
import { authPostEmpty, authPostJson } from "../../session/api/auth-http";

export interface ClaimDocumentsBonusResponse {
  granted: boolean;
  amount: number;
  ttlHours: number;
}

interface ClaimDocumentsBonusRaw {
  granted: boolean;
  amount: number;
  ttl_hours: number;
}

const ENDPOINT = "/api/v2/auth/claim_documents_bonus";

/**
 * Запросить выдачу бонуса за загрузку документов в первые 24 ч.
 * Idempotent: повторный вызов вернёт `granted=false`.
 */
export async function claimDocumentsBonus(): Promise<ClaimDocumentsBonusResponse> {
  const raw = await authPostJson<ClaimDocumentsBonusRaw>(
    `${getRestApiOrigin()}${ENDPOINT}`,
  );
  return {
    granted: raw.granted,
    amount: raw.amount,
    ttlHours: raw.ttl_hours,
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
