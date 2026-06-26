const ACCESS_TOKEN_KEY = "azv_access_token";
const REFRESH_TOKEN_KEY = "azv_refresh_token";
const ME_CACHE_KEY = "azv_me_cache";

const TOKEN_MAX_AGE_DAYS = 365;

function setCookie(name: string, value: string, days: number): void {
  const expires = new Date(Date.now() + days * 864e5).toUTCString();
  document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires}; path=/; SameSite=Lax`;
}

function getCookie(name: string): string | null {
  const match = document.cookie.match(
    new RegExp("(?:^|; )" + name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "=([^;]*)")
  );
  return match ? decodeURIComponent(match[1]) : null;
}

function deleteCookie(name: string): void {
  document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
}

export function saveTokens(accessToken: string, refreshToken: string): void {
  setCookie(ACCESS_TOKEN_KEY, accessToken, TOKEN_MAX_AGE_DAYS);
  setCookie(REFRESH_TOKEN_KEY, refreshToken, TOKEN_MAX_AGE_DAYS);
}

export function getAccessToken(): string | null {
  if (typeof document === "undefined") return null;
  return getCookie(ACCESS_TOKEN_KEY);
}

export function getRefreshToken(): string | null {
  if (typeof document === "undefined") return null;
  return getCookie(REFRESH_TOKEN_KEY);
}

export function clearTokens(): void {
  deleteCookie(ACCESS_TOKEN_KEY);
  deleteCookie(REFRESH_TOKEN_KEY);
  deleteCookie(ME_CACHE_KEY);
}

export function isAuthenticated(): boolean {
  return !!getAccessToken();
}

export interface MeCacheData {
  /**
   * Версия схемы кэша — должна совпадать с `ME_CACHE_SCHEMA_VERSION`
   * в `middleware.ts` (там копия константы). На несовпадении middleware
   * инвалидирует cookie и перевыгружает `/user/me`. Поле опционально
   * для совместимости со старыми клиентскими callsite'ами
   * `updateMeCachePartial({...})` без schemaVersion — там значение
   * подмёрджится из prev.
   */
  schemaVersion?: number;
  id: string;
  isEmailVerified: boolean;
  isDocumentsUploaded: boolean;
  isInformationsFilled: boolean | null;
  isCitizenKz: boolean | null;
  isContractsSigned: boolean | null;
  isPhotosUploaded: boolean | null;
  isCertificatesUploaded: boolean;
  email: string | null;
  role: string | null;
  /**
   * Поля, читаемые middleware'ом для решения «возвращать ли юзера на /finish».
   * Должны переживать SPA-навигации: иначе кэш отстаёт от реального /me,
   * и юзер либо застревает на бонус-экране, либо проскакивает мимо.
   */
  lastTransactionType?: string | null;
  earlyDocsBonusGranted?: boolean;
  earlyDocsBonusWindowExpired?: boolean;
  /**
   * Активный осмотр механика (PENDING/IN_PROGRESS) — нужен middleware'у
   * для редиректа на `/mechanic/inspection/{id}` и MechanicBottomNav для
   * шортката-аватара. null — нет активного.
   */
  activeInspectionId?: string | null;
  /**
   * Активная аренда клиента (RESERVED/IN_USE/DELIVERING/SCHEDULED) —
   * симметрично `activeInspectionId`. Используется ClientBottomNav
   * для аватара активной аренды и (опционально) middleware'ом для
   * редиректа клиента на `/client/rent/{id}`.
   */
  activeRentalId?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  patronymic?: string | null;
  iin?: string | null;
  passportNumber?: string | null;
  birthDate?: string | null;
  documentFrontUrl?: string | null;
  documentBackUrl?: string | null;
  selfieUrl?: string | null;
  driversLicenseUrl?: string | null;
  photosStep?: number | null;
  /** Режим загрузки документов для граждан КЗ: электронные PDF или фото. */
  kzDocumentsUploadMode?: "electronic" | "photo" | null;
}

export function saveMeCache(me: MeCacheData): void {
  if (typeof document === "undefined") return;
  const prev = getMeCache();
  const merged: MeCacheData = {
    ...(prev ?? {}),
    ...me,
  } as MeCacheData;
  if (me.kzDocumentsUploadMode === undefined && prev?.kzDocumentsUploadMode != null) {
    merged.kzDocumentsUploadMode = prev.kzDocumentsUploadMode;
  }
  setCookie(ME_CACHE_KEY, JSON.stringify(merged), TOKEN_MAX_AGE_DAYS);
}

export function clearMeCache(): void {
  if (typeof document === "undefined") return;
  deleteCookie(ME_CACHE_KEY);
}

export function getMeCache(): MeCacheData | null {
  if (typeof document === "undefined") return null;
  const raw = getCookie(ME_CACHE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as MeCacheData;
  } catch {
    return null;
  }
}

export function updateMeCachePartial(partial: Partial<MeCacheData>): void {
  if (typeof document === "undefined") return;
  const current = getMeCache();
  if (!current) return;
  saveMeCache({ ...current, ...partial });
}

export { ACCESS_TOKEN_KEY, REFRESH_TOKEN_KEY, ME_CACHE_KEY };
