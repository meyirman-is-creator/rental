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
  const result = await gqlFetch<{
    refreshToken: { accessToken: string; refreshToken: string; tokenType: string };
  }>(REFRESH_MUTATION, { refreshToken });

  if (result.error || !result.data) return null;
  return result.data.refreshToken;
}

async function fetchMe(token: string): Promise<MeData | null> {
  const result = await gqlFetch<{ me: MeData }>(ME_QUERY, {}, token);
  if (result.error || !result.data) return null;
  return result.data.me;
}

// ── Me cache cookie helpers ──

function readMeCache(request: NextRequest): MeData | null {
  const raw = request.cookies.get(ME_CACHE_KEY)?.value;
  if (!raw) return null;
  try {
    return JSON.parse(raw) as MeData;
  } catch {
    return null;
  }
}

function setMeCacheCookie(response: NextResponse, me: MeData): void {
  response.cookies.set(ME_CACHE_KEY, JSON.stringify(me), {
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
  if (me) setMeCacheCookie(res, me);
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
      pathname.startsWith("/auth/registration/finish") ||
      pathname.startsWith("/auth/registration/set-email") ||
      pathname.startsWith("/auth/registration/verify-email")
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
      const res = NextResponse.redirect(new URL("/auth", request.url));
      return clearTokenCookies(res);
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
        }
      }
    }

    if (!me) {
      if (pathname.startsWith("/auth")) {
        return clearTokenCookies(NextResponse.next());
      }
      return clearTokenCookies(NextResponse.redirect(new URL("/auth", request.url)));
    }

    const meForCookie = meFetched ? me : null;

    // ====== Registration funnel (strict priority) ======

    if (me.email == null || me.email.trim() === "") {
      if (pathname.startsWith("/auth/registration/set-email")) {
        return makeResponse(request, null, newTokens, meForCookie);
      }
      if (pathname.startsWith("/auth/registration/verify-email") && request.nextUrl.searchParams.get("email")?.trim()) {
        return makeResponse(request, null, newTokens, meForCookie);
      }
      return makeResponse(request, "/auth/registration/set-email", newTokens, meForCookie);
    }

    if (!me.isEmailVerified) {
      if (pathname.startsWith("/auth/registration/verify-email")) {
        return makeResponse(request, null, newTokens, meForCookie);
      }
      return makeResponse(request, "/auth/registration/verify-email", newTokens, meForCookie);
    }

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

    const citizen = String(me.isCitizenKz);
    const certificatesRequired = me.isCitizenKz === true && !me.isCertificatesUploaded;
    const uploadDocumentComplete =
      me.isInformationsFilled && me.isPhotosUploaded && !certificatesRequired;

    if (!uploadDocumentComplete) {
      const onUploadDocument =
        pathname === "/auth/upload-document" ||
        pathname.startsWith("/auth/upload-document/informations") ||
        pathname.startsWith("/auth/upload-document/photos") ||
        pathname.startsWith("/auth/upload-document/certificates") ||
        pathname.startsWith("/auth/upload-document/finish") ||
        pathname.startsWith("/auth/upload-document/map");
      if (onUploadDocument) {
        return makeResponse(request, null, newTokens, meForCookie);
      }
      if (!me.isInformationsFilled) {
        return makeResponse(request, `/auth/upload-document/informations?citizen=${citizen}`, newTokens, meForCookie);
      }
      if (!me.isPhotosUploaded) {
        return makeResponse(request, `/auth/upload-document/photos?citizen=${citizen}`, newTokens, meForCookie);
      }
      if (certificatesRequired) {
        return makeResponse(request, "/auth/upload-document/certificates?citizen=true", newTokens, meForCookie);
      }
    }

    // ====== All funnel steps passed — user is fully set up ======
    // (finish уже обработан выше — не редиректим)

    if (pathname.startsWith("/auth")) {
      return makeResponse(request, "/client/map", newTokens, meForCookie);
    }

    return makeResponse(request, null, newTokens, meForCookie);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/client/:path*", "/auth/:path*"],
};
