import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const ACCESS_TOKEN_KEY = "azv_access_token";
const REFRESH_TOKEN_KEY = "azv_refresh_token";
const ME_CACHE_KEY = "azv_me_cache";
const COOKIE_MAX_AGE = 30 * 24 * 60 * 60;
const GRAPHQL_URL =
  process.env.NEXT_PUBLIC_GRAPHQL_URL ?? "https://graphql.azvmotors.kz/graphql";

const ME_QUERY = `query Me { me { id isEmailVerified isDocumentsUploaded isInformationsFilled isCitizenKz isContractsSigned isPhotosUploaded isCertificatesUploaded email role } }`;
const REFRESH_MUTATION = `mutation RefreshToken($refreshToken: String!) { refreshToken(refreshToken: $refreshToken) { accessToken refreshToken tokenType } }`;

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
}

interface MeCacheExtended extends MeData {
  firstName?: string | null;
  lastName?: string | null;
  patronymic?: string | null;
  iin?: string | null;
  passportNumber?: string | null;
  birthDate?: string | null;
  driverLicenseExpiry?: string | null;
  idCardExpiry?: string | null;
  passportExpiry?: string | null;
  documentFrontUrl?: string | null;
  documentBackUrl?: string | null;
  selfieUrl?: string | null;
  driversLicenseUrl?: string | null;
  selfieWithLicenseUrl?: string | null;
  psychNeurologyCertificateUrl?: string | null;
  pensionContributionsCertificateUrl?: string | null;
  photosStep?: number | null;
  kzDocumentsUploadMode?: "electronic" | "photo" | null;
}

// ── GraphQL helpers ──

async function gqlFetch<T>(query: string, variables: Record<string, unknown> = {}, token?: string): Promise<{ data: T | null; error: boolean }> {
  try {
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (token) headers["Authorization"] = `Bearer ${token}`;

    const res = await fetch(GRAPHQL_URL, {
      method: "POST",
      headers,
      body: JSON.stringify({ query, variables }),
    });

    const json = await res.json();
    if (json.errors?.length) return { data: null, error: true };
    return { data: json.data as T, error: false };
  } catch {
    return { data: null, error: true };
  }
}

async function tryRefresh(
  refreshToken: string
): Promise<{ accessToken: string; refreshToken: string } | null> {
  const MAX_ATTEMPTS = 3;
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const result = await gqlFetch<{
      refreshToken: { accessToken: string; refreshToken: string; tokenType: string };
    }>(REFRESH_MUTATION, { refreshToken });

    if (!result.error && result.data) return result.data.refreshToken;

    if (attempt < MAX_ATTEMPTS - 1) {
      await new Promise((r) => setTimeout(r, 500 * (attempt + 1)));
    }
  }
  return null;
}

async function fetchMe(token: string): Promise<MeData | null> {
  const result = await gqlFetch<{ me: MeData }>(ME_QUERY, {}, token);
  if (result.error || !result.data) return null;
  return result.data.me;
}

// ── Me cache cookie helpers ──

function readMeCache(request: NextRequest): MeCacheExtended | null {
  const raw = request.cookies.get(ME_CACHE_KEY)?.value;
  if (!raw) return null;
  try {
    return JSON.parse(raw) as MeCacheExtended;
  } catch {
    return null;
  }
}

/** Редирект на /finish: не сбрасываем query текущего запроса, добавляем citizen + mode из профиля/кэша. */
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
  set("driverLicenseExpiry", cache.driverLicenseExpiry);
  set("idCardExpiry", cache.idCardExpiry);
  set("passportExpiry", cache.passportExpiry);
  set("documentFrontUrl", cache.documentFrontUrl);
  set("documentBackUrl", cache.documentBackUrl);
  set("selfieUrl", cache.selfieUrl);
  set("driversLicenseUrl", cache.driversLicenseUrl);
  set("selfieWithLicenseUrl", cache.selfieWithLicenseUrl);
  set("psychNeurologyCertificateUrl", cache.psychNeurologyCertificateUrl);
  set("pensionContributionsCertificateUrl", cache.pensionContributionsCertificateUrl);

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

// ── Token cookie helpers ──

function clearTokenCookies(response: NextResponse): NextResponse {
  response.cookies.set(ACCESS_TOKEN_KEY, "", { maxAge: 0, path: "/" });
  response.cookies.set(REFRESH_TOKEN_KEY, "", { maxAge: 0, path: "/" });
  clearMeCacheCookie(response);
  return response;
}

function setTokenCookies(
  response: NextResponse,
  accessToken: string,
  refreshToken: string
): NextResponse {
  response.cookies.set(ACCESS_TOKEN_KEY, accessToken, {
    maxAge: COOKIE_MAX_AGE,
    path: "/",
    sameSite: "lax",
  });
  response.cookies.set(REFRESH_TOKEN_KEY, refreshToken, {
    maxAge: COOKIE_MAX_AGE,
    path: "/",
    sameSite: "lax",
  });
  return response;
}

// ── Response builder ──

function makeResponse(
  request: NextRequest,
  redirectTo: string | null,
  tokens: { accessToken: string; refreshToken: string } | null,
  me: MeData | null = null,
): NextResponse {
  const res = redirectTo
    ? NextResponse.redirect(new URL(redirectTo, request.url))
    : NextResponse.next();
  if (tokens) setTokenCookies(res, tokens.accessToken, tokens.refreshToken);
  if (me) setMeCacheCookie(res, me, request);
  return res;
}

// ── Middleware ──

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // При переходе между страницами внутри приложения (RSC/prefetch) — не выполняем тяжёлую логику
  const isClientNavigation =
    request.headers.get("RSC") === "1" ||
    request.headers.get("Next-Router-Prefetch") !== null;
  if (isClientNavigation) {
    return NextResponse.next();
  }

  let accessToken = request.cookies.get(ACCESS_TOKEN_KEY)?.value;
  const refreshTokenValue = request.cookies.get(REFRESH_TOKEN_KEY)?.value;

  // --- Protected pages without any token → redirect to /auth ---
  if (!accessToken && !refreshTokenValue) {
    if (
      pathname.startsWith("/client") ||
      pathname.startsWith("/auth/upload-document") ||
      pathname.startsWith("/auth/registration/finish")
    ) {
      return NextResponse.redirect(new URL("/auth", request.url));
    }
    return NextResponse.next();
  }

  // --- No access token but have refresh → try refresh ---
  let newTokens: { accessToken: string; refreshToken: string } | null = null;

  if (!accessToken && refreshTokenValue) {
    newTokens = await tryRefresh(refreshTokenValue);
    if (!newTokens) {
      // Refresh не удался (сеть/таймаут) — НЕ удаляем refresh cookie,
      // пропускаем запрос дальше, чтобы не терять сессию пользователя.
      // При следующем запросе попробуем снова.
      return NextResponse.next();
    }
    accessToken = newTokens.accessToken;
  }

  // --- Have access token → resolve user data ---
  if (accessToken) {
    const cachedMe = readMeCache(request);
    let me: MeData | null = cachedMe;
    let meFetched = false;

    if (!me) {
      me = await fetchMe(accessToken);
      meFetched = true;

      if (!me && refreshTokenValue && !newTokens) {
        newTokens = await tryRefresh(refreshTokenValue);
        if (newTokens) {
          accessToken = newTokens.accessToken;
          me = await fetchMe(accessToken);
          // Если повторный вызов fetchMe после успешного refresh вернул данные —
          // тоже считаем, что me было получено в рамках этого запроса и обновляем cookie.
          if (me) {
            meFetched = true;
          }
        }
      }
    }

    if (!me) {
      if (refreshTokenValue) {
        // Не удалось получить данные пользователя, но refresh token есть —
        // не выходим, пропускаем запрос (при следующей навигации попробуем снова).
        return NextResponse.next();
      }
      // Нет refresh token — полноценный выход
      if (pathname.startsWith("/auth")) {
        return clearTokenCookies(NextResponse.next());
      }
      return clearTokenCookies(NextResponse.redirect(new URL("/auth", request.url)));
    }

    const meForCookie = meFetched ? me : null;

    // ====== Registration funnel (strict priority) ======

    if (me.isContractsSigned !== true) {
      if (pathname.startsWith("/auth/registration/finish")) {
        return makeResponse(request, null, newTokens, meForCookie);
      }
      return makeResponse(request, "/auth/registration/finish", newTokens, meForCookie);
    }

    if (me.isCitizenKz == null) {
      if (pathname === "/auth/upload-document" || pathname.startsWith("/auth/upload-document/map")) {
        return makeResponse(request, null, newTokens, meForCookie);
      }
      return makeResponse(request, "/auth/upload-document", newTokens, meForCookie);
    }

    // Страница finish — всегда разрешаем при явном переходе (после загрузки документов)
    if (pathname.startsWith("/auth/upload-document/finish")) {
      return makeResponse(request, null, newTokens, meForCookie);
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
        return makeResponse(request, null, newTokens, meForCookie);
      }
      if (!me.isInformationsFilled) {
        const url = buildUploadRedirectUrl("/auth/upload-document/informations", me, cachedMe);
        return makeResponse(request, url, newTokens, meForCookie);
      }
      if (!me.isPhotosUploaded) {
        const url = buildUploadRedirectUrl("/auth/upload-document/photos", me, cachedMe);
        return makeResponse(request, url, newTokens, meForCookie);
      }
    }

    // ====== Документы загружены: превью только по явному переходу (кнопка «Дальше») ======
    // Пока пользователь на шагах загрузки (/photos и т.д.) — не редиректим на /finish.

    if (
      pathname.startsWith("/auth/upload-document/photos") ||
      pathname.startsWith("/auth/upload-document/informations") ||
      pathname === "/auth/upload-document"
    ) {
      return makeResponse(request, null, newTokens, meForCookie);
    }

    if (pathname.startsWith("/auth/upload-document/map")) {
      return makeResponse(request, null, newTokens, meForCookie);
    }

    if (pathname.startsWith("/auth")) {
      const url = buildFinishRedirectUrl(request, me, cachedMe);
      return makeResponse(request, url, newTokens, meForCookie);
    }

    return makeResponse(request, null, newTokens, meForCookie);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/client/:path*", "/auth/:path*"],
};
