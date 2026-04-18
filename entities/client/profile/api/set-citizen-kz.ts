import { getRestApiOrigin } from "@/shared/network";
import { authPatchFormData, getAccessToken } from "@/entities/auth/session";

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
