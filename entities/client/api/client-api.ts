import { authPatchFormData, getRestApiOrigin } from "@/shared/api/rest-client";
import { getAccessToken } from "@/entities/auth/lib/token";

export async function setCitizenKz(
  isCitizenKz: boolean,
): Promise<{ id: string; isCitizenKz: boolean }> {
  const fd = new FormData();
  fd.append("is_citizen_kz", isCitizenKz ? "true" : "false");
  fd.append("overwrite", "false");

  const res = await authPatchFormData(
    `${getRestApiOrigin()}/api/v2/auth/upload_documents`,
    fd,
  );
  await res.json().catch(() => ({}));

  const token = getAccessToken();
  return {
    id: token ? "me" : "",
    isCitizenKz,
  };
}
