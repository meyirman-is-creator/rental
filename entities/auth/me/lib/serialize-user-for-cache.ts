import type { User } from "../model/types";
import type { MeCacheData } from "@/entities/auth/session";
import { ME_CACHE_SCHEMA_VERSION } from "./map-user-me";

/**
 * Конвертирует уже-замапенный Redux-`User` в payload для cookie
 * `azv_me_cache`. Симметричен `mapUserMeToMiddlewareMe(rawJson)`, но
 * принимает наш TS-`User` — используется RTK-listener'ом
 * `meCacheSyncMiddleware`, который ловит любую мутацию `auth.user`
 * и пишет cookie. За счёт этого middleware и SSR-стэк всегда видят
 * актуальный снимок без ожидания следующего fetchMe.
 *
 * Доп. клиентские поля кэша (`kzDocumentsUploadMode`, `photosStep`)
 * сюда не подмешиваются — они орто´гональны /user/me и пишутся
 * напрямую через `updateMeCachePartial(...)`.
 */
export function serializeUserForCache(user: User): MeCacheData {
  // activeInspectionId — то же fallback'ующее правило, что и в
  // `mapUserMeToMiddlewareMe`: сперва active_inspection (источник
  // правды), если поля нет (старые бэкенд-стейджи) — эвристика
  // по lastInspection.status.
  const activeInspectionId =
    user.activeInspection?.id ??
    (user.lastInspection &&
    (user.lastInspection.status === "PENDING" ||
      user.lastInspection.status === "IN_USE")
      ? user.lastInspection.id
      : null);

  // Активная аренда — источник правды для ClientBottomNav. Fallback'а
  // нет: либо есть, либо null.
  const activeRentalId = user.activeRental?.id ?? null;

  return {
    schemaVersion: ME_CACHE_SCHEMA_VERSION,
    id: user.id,
    isEmailVerified: user.isEmailVerified,
    isDocumentsUploaded: user.isDocumentsUploaded,
    isInformationsFilled: user.isInformationsFilled ?? false,
    isCitizenKz: user.isCitizenKz,
    isContractsSigned: user.isContractsSigned ?? null,
    isPhotosUploaded: user.isPhotosUploaded ?? null,
    isCertificatesUploaded: user.isCertificatesUploaded,
    email: user.email,
    role: user.role,
    lastTransactionType: user.lastTransaction?.transactionType ?? null,
    earlyDocsBonusGranted: user.earlyDocsBonus.granted,
    earlyDocsBonusWindowExpired: user.earlyDocsBonus.windowExpired,
    activeInspectionId,
    activeRentalId,
    // Профильные поля — `saveMeCache` сольёт их с prev-кэшем (включая
    // клиентские `kzDocumentsUploadMode/photosStep`), так что overwrite
    // безопасен и сохраняет orthogonal-state.
    firstName: user.firstName,
    lastName: user.lastName,
    patronymic: user.middleName,
    iin: user.iin,
    passportNumber: user.passportNumber,
    birthDate: user.birthDate,
    documentFrontUrl: user.documentFrontUrl,
    documentBackUrl: user.documentBackUrl,
    selfieUrl: user.selfieUrl,
  };
}
