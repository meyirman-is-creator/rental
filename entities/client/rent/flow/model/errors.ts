// Структурированный парсер ошибок rent-эндпоинтов.
//
// authPostJson бросает Error(readFastApiError(res)) — сообщение — это
// либо строка, либо JSON-stringified FastAPI-detail. Парсер пытается:
//   1) распарсить сообщение как JSON и достать `detail.code`/`detail.reason`
//      (структурный контракт с бэком — предпочтительный);
//   2) fallback: substring-match по известным маркерам (legacy).

/** Известные коды ошибок rent-mutation'ов. */
export type RentErrorCode =
  | "negative_balance_at_complete"
  | "unknown";

export interface RentError {
  code: RentErrorCode;
  /** Исходное сообщение — можно показать пользователю, если код `unknown`. */
  message: string;
}

const KNOWN_CODES: readonly RentErrorCode[] = ["negative_balance_at_complete"];

function isRentErrorCode(v: unknown): v is RentErrorCode {
  return typeof v === "string" && (KNOWN_CODES as readonly string[]).includes(v);
}

export function parseRentError(e: unknown): RentError {
  const raw =
    e instanceof Error
      ? e.message
      : typeof e === "string"
        ? e
        : "";
  if (!raw) return { code: "unknown", message: "" };

  // 1) JSON-структурированный вариант (предпочтительный).
  try {
    const parsed: unknown = JSON.parse(raw);
    const detail = extractDetail(parsed);
    if (detail && typeof detail === "object") {
      const d = detail as Record<string, unknown>;
      const codeField = d.code ?? d.error_code ?? d.reason;
      if (isRentErrorCode(codeField)) {
        const message =
          typeof d.message === "string" ? d.message : raw;
        return { code: codeField, message };
      }
    }
  } catch {
    /* not JSON — fall through */
  }

  // 2) Legacy substring-match — safety net до перехода бэка на JSON-код.
  for (const code of KNOWN_CODES) {
    if (raw.includes(code)) {
      return { code, message: raw };
    }
  }

  return { code: "unknown", message: raw };
}

function extractDetail(parsed: unknown): unknown {
  if (parsed && typeof parsed === "object" && "detail" in parsed) {
    return (parsed as { detail: unknown }).detail;
  }
  return parsed;
}
