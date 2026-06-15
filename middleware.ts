import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { mapUserMeToMiddlewareMe } from "@/entities/auth/me";

const ACCESS_TOKEN_KEY = "azv_access_token";
const REFRESH_TOKEN_KEY = "azv_refresh_token";
const ME_CACHE_KEY = "azv_me_cache";
/** 1 год — срок жизни access / refresh / me cache cookie */
const COOKIE_MAX_AGE = 365 * 24 * 60 * 60;

/**
 * Кэш активного осмотра механика. Короткий TTL — чтобы после
 * /complete или /cancel cookie не залип на старом rental_id и
 * не загонял механика обратно в завершённый осмотр.
 *
 * Клиент-сайд после complete/cancel сам стирает этот cookie
 * (см. useCompleteInspection / useCancelInspection), но мы всё
 * равно держим TTL как страховку.
 */
const ACTIVE_INSPECTION_KEY = "azv_active_inspection";
const ACTIVE_INSPECTION_TTL_MS = 60_000; // 1 минута
const ACTIVE_INSPECTION_COOKIE_MAX_AGE = 120; // 2 минуты на куку (с запасом)

function getApiOrigin(): string {
  const raw =
    process.env.NEXT_PUBLIC_API_BASE_URL ?? "https://api.azvmotors.kz/";
  return raw.replace(/\/?$/, "");
}

interface MeData {
  id: string;
  isEmailVerified: boolean;
  isDocumentsUploaded: boolean;
  isInformationsFilled: boolean;
  isCitizenKz: boolean | null;
  isContractsSigned: boolean | null;
  isPhotosUploaded: boolean | null;
  isCertificatesUploaded: boolean;
  email: string | null;
  role: string | null;
  /**
   * `transaction_type` последней транзакции — `null`, если в кошельке ещё не
   * было ни одной операции. Сам тип нас не интересует: важен лишь факт, что
   * у юзера есть хоть одна транзакция (тогда `/finish` уже пройден).
   */
  lastTransactionType: string | null;
  /** Бонус «10 000 ₸ за документы» уже зачислен (UserBonus в БД). */
  earlyDocsBonusGranted: boolean;
  /** Окно выдачи (24 ч с created_at) истекло — бонус уже не дадут. */
  earlyDocsBonusWindowExpired: boolean;
}

/**
 * True, если юзер уже миновал экран `/auth/upload-document/finish`.
 *
 * Возвращаем true в трёх случаях:
 *   1. Есть хоть одна транзакция в кошельке — `/finish` пройден ранее.
 *   2. Бонус зачислен (`earlyDocsBonusGranted`) — на тот же экран возвращать
 *      бессмысленно, даже если транзакция ещё не дошла из-за WS-задержки.
 *   3. Окно выдачи истекло (`earlyDocsBonusWindowExpired`) и бонус так и не
 *      получили — иначе пользователь без транзакций застрял бы в цикле
 *      «/finish → клик → ничего не выдали → снова /finish».
 */
function hasMovedPastBonusScreen(me: MeData): boolean {
  return (
    me.lastTransactionType !== null ||
    me.earlyDocsBonusGranted ||
    me.earlyDocsBonusWindowExpired
  );
}

interface MeCacheExtended extends MeData {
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
  kzDocumentsUploadMode?: "electronic" | "photo" | null;
}

async function fetchMe(token: string): Promise<MeData | null> {
  try {
    const res = await fetch(`${getApiOrigin()}/api/v2/auth/user/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return null;
    const raw = (await res.json()) as Record<string, unknown>;
    return mapUserMeToMiddlewareMe(raw as Record<string, any>);
  } catch {
    return null;
  }
}

function readMeCache(request: NextRequest): MeCacheExtended | null {
  const raw = request.cookies.get(ME_CACHE_KEY)?.value;
  if (!raw) return null;
  try {
    return JSON.parse(raw) as MeCacheExtended;
  } catch {
    return null;
  }
}

function buildFinishRedirectUrl(
  request: NextRequest,
  me: MeData,
  cache: MeCacheExtended | null,
): string {
  const params = new URLSearchParams(request.nextUrl.searchParams);
  params.set("citizen", String(me.isCitizenKz));
  if (cache?.kzDocumentsUploadMode === "electronic" || cache?.kzDocumentsUploadMode === "photo") {
    params.set("mode", cache.kzDocumentsUploadMode);
  }
  const dest = new URL("/auth/upload-document/finish", request.url);
  dest.search = params.toString();
  return dest.pathname + dest.search;
}

function buildUploadRedirectUrl(
  basePath: string,
  me: MeData,
  cache: MeCacheExtended | null,
): string {
  const params = new URLSearchParams();
  params.set("citizen", String(me.isCitizenKz));

  if (!cache) return `${basePath}?${params.toString()}`;

  const set = (key: string, val: string | null | undefined) => {
    if (val) params.set(key, val);
  };

  set("firstName", cache.firstName);
  set("lastName", cache.lastName);
  set("patronymic", cache.patronymic);
  set("iin", cache.iin);
  set("passportNumber", cache.passportNumber);
  set("birthDate", cache.birthDate);
  set("documentFrontUrl", cache.documentFrontUrl);
  set("documentBackUrl", cache.documentBackUrl);
  set("selfieUrl", cache.selfieUrl);
  set("driversLicenseUrl", cache.driversLicenseUrl);

  if (basePath.includes("/photos")) {
    if (cache.photosStep != null) {
      params.set("step", String(cache.photosStep));
    }
    if (cache.kzDocumentsUploadMode === "electronic" || cache.kzDocumentsUploadMode === "photo") {
      params.set("mode", cache.kzDocumentsUploadMode);
    }
  }

  return `${basePath}?${params.toString()}`;
}

function setMeCacheCookie(response: NextResponse, me: MeData, request: NextRequest): void {
  const prev = readMeCache(request);
  const merged: MeCacheExtended = { ...(prev ?? {}), ...me };
  response.cookies.set(ME_CACHE_KEY, JSON.stringify(merged), {
    maxAge: COOKIE_MAX_AGE,
    path: "/",
    sameSite: "lax",
  });
}

function clearMeCacheCookie(response: NextResponse): void {
  response.cookies.set(ME_CACHE_KEY, "", { maxAge: 0, path: "/" });
}

function clearTokenCookies(response: NextResponse): NextResponse {
  response.cookies.set(ACCESS_TOKEN_KEY, "", { maxAge: 0, path: "/" });
  response.cookies.set(REFRESH_TOKEN_KEY, "", { maxAge: 0, path: "/" });
  clearMeCacheCookie(response);
  response.cookies.set(ACTIVE_INSPECTION_KEY, "", { maxAge: 0, path: "/" });
  return response;
}

interface ActiveInspectionCache {
  rentalId: string | null;
  at: number;
}

async function fetchActiveInspection(token: string): Promise<string | null> {
  try {
    const res = await fetch(
      `${getApiOrigin()}/api/v2/mechanic-inspections/my-active`,
      { headers: { Authorization: `Bearer ${token}` } },
    );
    if (!res.ok) return null;
    const data = (await res.json()) as { rental_id: string | null };
    return data.rental_id ?? null;
  } catch {
    return null;
  }
}

function readActiveInspectionCache(
  request: NextRequest,
): ActiveInspectionCache | null {
  const raw = request.cookies.get(ACTIVE_INSPECTION_KEY)?.value;
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as ActiveInspectionCache;
    if (typeof parsed.at !== "number") return null;
    return parsed;
  } catch {
    return null;
  }
}

function setActiveInspectionCookie(
  response: NextResponse,
  rentalId: string | null,
): void {
  const payload: ActiveInspectionCache = { rentalId, at: Date.now() };
  response.cookies.set(ACTIVE_INSPECTION_KEY, JSON.stringify(payload), {
    maxAge: ACTIVE_INSPECTION_COOKIE_MAX_AGE,
    path: "/",
    sameSite: "lax",
  });
}

/**
 * Пути, которые НЕ перекрываются редиректом на активный осмотр,
 * даже если у механика он есть. Профиль, меню, чат, уведомления —
 * это критичные «всегда-доступные» экраны.
 */
function isInspectionAllowlistPath(pathname: string): boolean {
  return (
    pathname.startsWith("/mechanic/profile") ||
    pathname.startsWith("/mechanic/menu") ||
    pathname.startsWith("/mechanic/chat") ||
    pathname.startsWith("/mechanic/notifications") ||
    pathname.startsWith("/mechanic/terms")
  );
}

function makeResponse(
  request: NextRequest,
  redirectTo: string | null,
  me: MeData | null = null,
): NextResponse {
  const res = redirectTo
    ? NextResponse.redirect(new URL(redirectTo, request.url))
    : NextResponse.next();
  if (me) setMeCacheCookie(res, me, request);
  return res;
}

function isProtectedAuthPath(pathname: string): boolean {
  return (
    pathname.startsWith("/client") ||
    pathname.startsWith("/mechanic") ||
    pathname.startsWith("/auth/upload-document") ||
    pathname.startsWith("/auth/registration/finish")
  );
}

function isMechanicAreaRole(role: string | null): boolean {
  const normalized = (role ?? "").toLowerCase();
  return (
    normalized === "mechanic" ||
    normalized === "security" ||
    normalized === "admin"
  );
}

/**
 * Второй отказ МВД — конечное состояние заявки: дальше юзеру делать в
 * приложении нечего. Авто-выход: чистим токены и уводим на /auth, чтобы
 * не залипал на заблокированных экранах.
 */
function isSecondMvdReject(role: string | null): boolean {
  return (role ?? "").toUpperCase() === "REJECTSECOND";
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isClientNavigation =
    request.headers.get("RSC") === "1" ||
    request.headers.get("Next-Router-Prefetch") !== null;
  if (isClientNavigation) {
    return NextResponse.next();
  }

  const accessToken = request.cookies.get(ACCESS_TOKEN_KEY)?.value;

  if (!accessToken) {
    if (isProtectedAuthPath(pathname)) {
      return NextResponse.redirect(new URL("/auth", request.url));
    }
    return NextResponse.next();
  }

  const cachedMe = readMeCache(request);
  let me: MeData | null = cachedMe;
  let meFetched = false;

  // Кэш считаем устаревшим, если в нём нет ключевых полей, добавленных в
  // новых релизах (бонус-флагов). Иначе на старых cookie middleware решает
  // по undefined → false и неправильно гоняет юзера на /finish. Проверяем
  // через `in`, т.к. в куках теоретически может лежать legacy-JSON без
  // этого ключа — типизация MeData это не отражает.
  const cacheHasBonusFields =
    me != null && "earlyDocsBonusGranted" in me;

  if (!me || !cacheHasBonusFields) {
    me = await fetchMe(accessToken);
    meFetched = true;
  }

  if (!me) {
    if (pathname.startsWith("/auth")) {
      return clearTokenCookies(NextResponse.next());
    }
    if (isProtectedAuthPath(pathname)) {
      return clearTokenCookies(NextResponse.redirect(new URL("/auth", request.url)));
    }
    return clearTokenCookies(NextResponse.redirect(new URL("/auth", request.url)));
  }

  const meForCookie = meFetched ? me : null;

  // Авто-выход при втором отказе МВД — раньше остальных проверок,
  // чтобы пользователь не успел уйти на онбординг/upload-document/finish.
  if (isSecondMvdReject(me.role)) {
    if (pathname.startsWith("/auth") && !isProtectedAuthPath(pathname)) {
      // Уже на публичной странице авторизации — даём дойти, но всё равно
      // вычищаем сессию, чтобы при возврате он начал с чистого листа.
      return clearTokenCookies(NextResponse.next());
    }
    return clearTokenCookies(
      NextResponse.redirect(new URL("/auth", request.url)),
    );
  }

  if (me.isContractsSigned !== true) {
    if (pathname.startsWith("/auth/registration/finish")) {
      return makeResponse(request, null, meForCookie);
    }
    return makeResponse(request, "/auth/registration/finish", meForCookie);
  }

  if (me.isCitizenKz == null) {
    if (pathname === "/auth/upload-document" || pathname.startsWith("/auth/upload-document/map")) {
      return makeResponse(request, null, meForCookie);
    }
    return makeResponse(request, "/auth/upload-document", meForCookie);
  }

  if (pathname.startsWith("/auth/upload-document/finish")) {
    // Бонус уже выдан — пользователь не должен попадать обратно на /finish.
    if (hasMovedPastBonusScreen(me)) {
      const target = isMechanicAreaRole(me.role)
        ? "/mechanic/vehicles/map"
        : "/client/vehicles/map";
      return makeResponse(request, target, meForCookie);
    }
    return makeResponse(request, null, meForCookie);
  }

  const uploadDocumentComplete =
    me.isInformationsFilled === true && me.isPhotosUploaded === true;

  if (!uploadDocumentComplete) {
    const onUploadDocument =
      pathname === "/auth/upload-document" ||
      pathname.startsWith("/auth/upload-document/informations") ||
      pathname.startsWith("/auth/upload-document/photos") ||
      pathname.startsWith("/auth/upload-document/finish") ||
      pathname.startsWith("/auth/upload-document/map");
    if (onUploadDocument) {
      return makeResponse(request, null, meForCookie);
    }
    if (!me.isInformationsFilled) {
      const url = buildUploadRedirectUrl("/auth/upload-document/informations", me, cachedMe);
      return makeResponse(request, url, meForCookie);
    }
    if (!me.isPhotosUploaded) {
      const url = buildUploadRedirectUrl("/auth/upload-document/photos", me, cachedMe);
      return makeResponse(request, url, meForCookie);
    }
  }

  if (
    pathname.startsWith("/auth/upload-document/photos") ||
    pathname.startsWith("/auth/upload-document/informations") ||
    pathname === "/auth/upload-document"
  ) {
    return makeResponse(request, null, meForCookie);
  }

  if (pathname.startsWith("/auth/upload-document/map")) {
    return makeResponse(request, null, meForCookie);
  }

  if (pathname.startsWith("/auth")) {
    // Если бонус уже забран — не возвращаем пользователя на /finish, ведём в основное приложение.
    if (hasMovedPastBonusScreen(me)) {
      const target = isMechanicAreaRole(me.role)
        ? "/mechanic/vehicles/map"
        : "/client/vehicles/map";
      return makeResponse(request, target, meForCookie);
    }
    const url = buildFinishRedirectUrl(request, me, cachedMe);
    return makeResponse(request, url, meForCookie);
  }

  // Юзер с уже подписанными договорами и загруженными документами, но без
  // транзакций / без выданного бонуса / в пределах окна выдачи — должен
  // вернуться на /finish, чтобы забрать бонус. Без этой ветки юзер,
  // попавший на /client/* или /mechanic/* напрямую (deep link, рефреш после
  // первого редиректа), мимо бонус-экрана уже не вернётся.
  if (!hasMovedPastBonusScreen(me)) {
    const url = buildFinishRedirectUrl(request, me, cachedMe);
    return makeResponse(request, url, meForCookie);
  }

  if (isMechanicAreaRole(me.role)) {
    if (pathname === "/" || pathname.startsWith("/client")) {
      return makeResponse(request, "/mechanic/vehicles/map", meForCookie);
    }
  } else {
    if (pathname.startsWith("/mechanic")) {
      return makeResponse(request, "/client/vehicles/map", meForCookie);
    }
  }

  // Активный осмотр перекрывает обычные mechanic-маршруты.
  // Идём СЮДА только если выше /auth-редиректы и client↔mechanic
  // развилка уже отработали — иначе перехватим что-то лишнее.
  if (isMechanicAreaRole(me.role) && pathname.startsWith("/mechanic")) {
    const onInspectionScreen = pathname.startsWith("/mechanic/inspection/");
    const onAllowlist = isInspectionAllowlistPath(pathname);

    // На самой инспекции и в allowlist-разделах /my-active не дёргаем —
    // пользователь уже там, где надо, или сознательно ушёл в профиль.
    if (!onInspectionScreen && !onAllowlist) {
      const cache = readActiveInspectionCache(request);
      const isCacheFresh =
        cache && Date.now() - cache.at < ACTIVE_INSPECTION_TTL_MS;

      let activeId: string | null;
      let cookieNeedsUpdate: boolean;
      if (isCacheFresh) {
        activeId = cache!.rentalId;
        cookieNeedsUpdate = false;
      } else {
        activeId = await fetchActiveInspection(accessToken);
        cookieNeedsUpdate = true;
      }

      if (activeId) {
        const target = `/mechanic/inspection/${activeId}`;
        // Защита от deep-link на чужой/старый осмотр: если URL уже
        // ведёт на /mechanic/inspection/X, X != active — гоним на active.
        if (!pathname.startsWith(target)) {
          const res = NextResponse.redirect(new URL(target, request.url));
          if (meForCookie) setMeCacheCookie(res, meForCookie, request);
          if (cookieNeedsUpdate) setActiveInspectionCookie(res, activeId);
          return res;
        }
      } else if (cookieNeedsUpdate) {
        // Активной нет — обновим cookie на финальном ответе ниже.
        const res = NextResponse.next();
        if (meForCookie) setMeCacheCookie(res, meForCookie, request);
        setActiveInspectionCookie(res, null);
        return res;
      }
    }
  }

  return makeResponse(request, null, meForCookie);
}

export const config = {
  matcher: ["/client/:path*", "/mechanic/:path*", "/auth/:path*"],
};
