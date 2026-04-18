import { getRestApiOrigin } from "@/shared/network";
import { authPatchFormData } from "../../session/api/auth-http";
import type { KycUploadFormField } from "../model/types";

/**
 * Загрузка файлов документов напрямую в KYC (без /api/v1/storage/upload).
 * По умолчанию overwrite=true — можно перезаписать уже загруженный документ.
 */
export async function patchUploadDocumentFiles(
  files: Partial<Record<KycUploadFormField, File | Blob>>,
  options?: { overwrite?: boolean },
): Promise<void> {
  const fd = new FormData();
  let hasFile = false;
  for (const [key, file] of Object.entries(files) as [
    KycUploadFormField,
    File | Blob | undefined,
  ][]) {
    if (file == null) continue;
    if (file instanceof Blob) {
      if (file instanceof File) {
        fd.append(key, file);
      } else {
        fd.append(key, file, `${key}.jpg`);
      }
      hasFile = true;
    }
  }
  if (!hasFile) return;
  const overwrite = options?.overwrite !== false;
  fd.append("overwrite", overwrite ? "true" : "false");
  await authPatchFormData(
    `${getRestApiOrigin()}/api/v2/auth/upload_documents`,
    fd,
  );
}
