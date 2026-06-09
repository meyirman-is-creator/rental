import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { mapUserMeToMiddlewareMe } from "@/entities/auth/me";

const ACCESS_TOKEN_KEY = "azv_access_token";
const REFRESH_TOKEN_KEY = "azv_refresh_token";
const ME_CACHE_KEY = "azv_me_cache";
/** 1 год — срок жизни access / refresh / me cache cookie */
const COOKIE_MAX_AGE = 365 * 24 * 60 * 60;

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
}

/**
 * True, если юзер уже миновал экран `/auth/upload-document/finish`.
 *
 * Сигнал — наличие любой транзакции кошелька. Логика: первой транзакцией
 * после онбординга бэкенд создаёт `support_bonus_granted`; всё, что после
 * (`rent_minute_charge`, `wallet_topup`, …), тоже означает, что бонусный
 * экран был пройден. Поэтому достаточно проверить, что `last_transaction`
 * вообще есть — конкретный `transaction_type` значения не имеет.
 */
function hasMovedPastBonusScreen(me: MeData): boolean {
  return me.lastTransactionType !== null;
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
  return response;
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

  if (!me) {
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

  if (isMechanicAreaRole(me.role)) {
    if (pathname === "/" || pathname.startsWith("/client")) {
      return makeResponse(request, "/mechanic/vehicles/map", meForCookie);
    }
  } else {
    if (pathname.startsWith("/mechanic")) {
      return makeResponse(request, "/client/vehicles/map", meForCookie);
    }
  }

  return makeResponse(request, null, meForCookie);
}

export const config = {
  matcher: ["/client/:path*", "/mechanic/:path*", "/auth/:path*"],
};
