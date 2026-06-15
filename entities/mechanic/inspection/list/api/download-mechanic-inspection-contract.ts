import { authFetch } from "@/entities/auth/session";
import { getRestApiOrigin } from "@/shared/network";

const CONTENT_DISP_FILENAME_RE = /filename\*?=(?:UTF-8'')?"?([^";\n]+)"?/i;

function extractFilename(
  headerValue: string | null,
  fallback: string,
): string {
  if (!headerValue) return fallback;
  const match = CONTENT_DISP_FILENAME_RE.exec(headerValue);
  if (!match) return fallback;
  try {
    return decodeURIComponent(match[1]);
  } catch {
    return match[1];
  }
}

/**
 * Скачивает заполненный HTML договора с бэкенда и кладёт его в `Downloads`.
 * Запрос идёт через authFetch, чтобы Bearer-токен ушёл на сервер.
 */
export async function downloadMechanicInspectionContract(
  inspectionId: string,
  contractType: string,
): Promise<void> {
  const url = `${getRestApiOrigin()}/api/v2/mechanic-inspections/${encodeURIComponent(inspectionId)}/contracts/${encodeURIComponent(contractType)}`;

  const res = await authFetch(url, { method: "GET" });
  const blob = await res.blob();

  const filename = extractFilename(
    res.headers.get("Content-Disposition"),
    `${contractType}_${inspectionId}.html`,
  );

  const objectUrl = URL.createObjectURL(blob);
  try {
    const a = document.createElement("a");
    a.href = objectUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
  } finally {
    setTimeout(() => URL.revokeObjectURL(objectUrl), 0);
  }
}
