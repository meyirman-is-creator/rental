import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const ACCESS_TOKEN_KEY = "azv_access_token";
const REFRESH_TOKEN_KEY = "azv_refresh_token";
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

function clearTokenCookies(response: NextResponse): NextResponse {
  response.cookies.set(ACCESS_TOKEN_KEY, "", { maxAge: 0, path: "/" });
  response.cookies.set(REFRESH_TOKEN_KEY, "", { maxAge: 0, path: "/" });
  return response;
}

function setTokenCookies(
  response: NextResponse,
  accessToken: string,
  refreshToken: string
): NextResponse {
  const maxAge = 30 * 24 * 60 * 60;
  response.cookies.set(ACCESS_TOKEN_KEY, accessToken, {
    maxAge,
    path: "/",
    sameSite: "lax",
  });
  response.cookies.set(REFRESH_TOKEN_KEY, refreshToken, {
    maxAge,
    path: "/",
    sameSite: "lax",
  });
  return response;
}

function makeResponse(
  request: NextRequest,
  redirectTo: string | null,
  tokens: { accessToken: string; refreshToken: string } | null,
): NextResponse {
  const res = redirectTo
    ? NextResponse.redirect(new URL(redirectTo, request.url))
    : NextResponse.next();
  if (tokens) setTokenCookies(res, tokens.accessToken, tokens.refreshToken);
  return res;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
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

  // --- Have access token → validate via /me ---
  if (accessToken) {
    let me = await fetchMe(accessToken);

    if (!me && refreshTokenValue && !newTokens) {
      newTokens = await tryRefresh(refreshTokenValue);
      if (newTokens) {
        accessToken = newTokens.accessToken;
        me = await fetchMe(accessToken);
      }
    }

    if (!me) {
      if (pathname.startsWith("/auth")) {
        return clearTokenCookies(NextResponse.next());
      }
      return clearTokenCookies(NextResponse.redirect(new URL("/auth", request.url)));
    }

    // ====== Registration funnel (strict priority) ======

    // 1) No email → /auth/registration/set-email (allow verify-email if email in URL — e.g. just after set-email submit)
    if (me.email == null || me.email.trim() === "") {
      if (pathname.startsWith("/auth/registration/set-email")) {
        return makeResponse(request, null, newTokens);
      }
      if (pathname.startsWith("/auth/registration/verify-email") && request.nextUrl.searchParams.get("email")?.trim()) {
        return makeResponse(request, null, newTokens);
      }
      return makeResponse(request, "/auth/registration/set-email", newTokens);
    }

    // 2) Email not verified → /auth/registration/verify-email
    if (!me.isEmailVerified) {
      if (pathname.startsWith("/auth/registration/verify-email")) {
        return makeResponse(request, null, newTokens);
      }
      return makeResponse(request, "/auth/registration/verify-email", newTokens);
    }

    // 3) Contracts not signed → /auth/registration/finish
    if (me.isContractsSigned !== true) {
      if (pathname.startsWith("/auth/registration/finish")) {
        return makeResponse(request, null, newTokens);
      }
      return makeResponse(request, "/auth/registration/finish", newTokens);
    }

    // 5) Citizenship not chosen → /auth/upload-document
    if (me.isCitizenKz == null) {
      if (pathname === "/auth/upload-document" || pathname.startsWith("/auth/upload-document/map")) {
        return makeResponse(request, null, newTokens);
      }
      return makeResponse(request, "/auth/upload-document", newTokens);
    }

    const citizen = String(me.isCitizenKz);
    const certificatesRequired = me.isCitizenKz === true && !me.isCertificatesUploaded;
    const uploadDocumentComplete =
      me.isInformationsFilled && me.isPhotosUploaded && !certificatesRequired;

    // 6–8) Upload-document flow not complete — allow free navigation between upload pages (incl. map)
    if (!uploadDocumentComplete) {
      const onUploadDocument =
        pathname === "/auth/upload-document" ||
        pathname.startsWith("/auth/upload-document/informations") ||
        pathname.startsWith("/auth/upload-document/photos") ||
        pathname.startsWith("/auth/upload-document/certificates") ||
        pathname.startsWith("/auth/upload-document/map");
      if (onUploadDocument) {
        return makeResponse(request, null, newTokens);
      }
      // Redirect to first incomplete step when coming from outside
      if (!me.isInformationsFilled) {
        return makeResponse(request, `/auth/upload-document/informations?citizen=${citizen}`, newTokens);
      }
      if (!me.isPhotosUploaded) {
        return makeResponse(request, `/auth/upload-document/photos?citizen=${citizen}`, newTokens);
      }
      if (certificatesRequired) {
        return makeResponse(request, "/auth/upload-document/certificates?citizen=true", newTokens);
      }
    }

    // ====== All funnel steps passed — user is fully set up ======

    // If still on /auth/*, redirect to /client/list
    if (pathname.startsWith("/auth")) {
      return makeResponse(request, "/client/list", newTokens);
    }

    return makeResponse(request, null, newTokens);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/client/:path*", "/auth/:path*"],
};
