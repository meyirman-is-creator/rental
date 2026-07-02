import type {
  Application,
  KycDocumentField,
  User,
} from "@/entities/auth/me";

/**
 * URL текущего загруженного файла по document-ключу.
 * User хранит id_card/selfie/паспорт (см. mapUserMePayload), а Application —
 * drivers_license/selfie_with_license (см. mapUserMeToApplication).
 * Возвращаем `null`, если файла нет — тогда карточка перезагрузки покажет пустой thumbnail.
 */
export function pickCurrentUrl(
  user: User | null,
  application: Application | null,
  documentKey: KycDocumentField,
): string | null {
  if (!user) return null;
  switch (documentKey) {
    case "id_front":
      return user.documentFrontUrl ?? null;
    case "id_back":
      return user.documentBackUrl ?? null;
    case "selfie":
      return user.selfieUrl ?? null;
    case "drivers_license":
      return application?.driversLicenseUrl ?? null;
    case "selfie_with_license":
      return application?.selfieWithLicenseUrl ?? null;
    default:
      return null;
  }
}
