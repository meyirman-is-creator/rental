import { authPatchFormData } from "@/entities/auth/session";
import { readFastApiError } from "@/shared/network";
import type {
  PatchPhotosResult,
  PhotoCategory,
  PhotoPhase,
} from "../model/types";
import { v2Url } from "./_url";

// PATCH /api/v2/mechanic-inspections/{rental_id}/photos
// 1..N файлов одной категории за раз. Селфи + overwrite — особый кейс.
export async function uploadPhotos(
  rentalId: string,
  args: {
    phase: PhotoPhase;
    category: PhotoCategory;
    files: File[];
    overwriteSelfie?: boolean;
  },
): Promise<PatchPhotosResult> {
  const fd = new FormData();
  fd.append("phase", args.phase);
  fd.append("category", args.category);
  if (args.overwriteSelfie) fd.append("overwrite_selfie", "true");
  for (const f of args.files) fd.append("files", f);

  const res = await authPatchFormData(v2Url(`/${rentalId}/photos`), fd);
  if (!res.ok) throw new Error(await readFastApiError(res));
  return (await res.json()) as PatchPhotosResult;
}
