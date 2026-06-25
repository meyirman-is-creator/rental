import { authPatchFormData } from "@/entities/auth/session";
import { readFastApiError } from "@/shared/network";
import type {
  PhotoCategory,
  PhotoPhase,
  RentalState,
} from "../model/types";
import { v2Url } from "./_url";

// PATCH /api/v2/rent/{rental_id}/photos
//  - 1..N файлов одной категории за раз
//  - selfie + overwrite_selfie=true — замена существующего
//  - exterior/interior: slot.name + slot.index обязательны
// Бэк возвращает свежий RentalState.
export async function uploadRentPhotos(
  rentalId: string,
  args: {
    phase: PhotoPhase;
    category: PhotoCategory;
    files: File[];
    overwriteSelfie?: boolean;
    slot?: { name: string; index: number };
  },
): Promise<RentalState> {
  const fd = new FormData();
  fd.append("phase", args.phase);
  fd.append("category", args.category);
  if (args.overwriteSelfie) fd.append("overwrite_selfie", "true");
  if (args.slot) {
    fd.append("slot_name", args.slot.name);
    fd.append("slot_index", String(args.slot.index));
  }
  for (const f of args.files) fd.append("files", f);

  const res = await authPatchFormData(v2Url(`/${rentalId}/photos`), fd);
  if (!res.ok) throw new Error(await readFastApiError(res));
  return (await res.json()) as RentalState;
}
