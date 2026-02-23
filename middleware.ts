import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const ACCESS_TOKEN_KEY = "azv_access_token";
const REFRESH_TOKEN_KEY = "azv_refresh_token";
const GRAPHQL_URL =
  process.env.NEXT_PUBLIC_GRAPHQL_URL ?? "https://graphql.azvmotors.kz/graphql";

const ME_QUERY = `query Me { me { id isEmailVerified isDocumentsUploaded isInformationsFilled isCitizenKz email role } }`;
const REFRESH_MUTATION = `mutation RefreshToken($refreshToken: String!) { refreshToken(refreshToken: $refreshToken) { accessToken refreshToken tokenType } }`;

interface MeData {
  id: string;
  isEmailVerified: boolean;
  isDocumentsUploaded: boolean;
  isInformationsFilled: boolean;
  isCitizenKz: boolean;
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

const AUTH_ALLOWED_WITH_TOKEN = [
  "/auth/registration/verify-email",
  "/auth/registration/set-email",
  "/auth/registration/finish",
  "/auth/upload-document",
];

function isAuthAllowedWithToken(pathname: string): boolean {
  return AUTH_ALLOWED_WITH_TOKEN.some((p) => pathname.startsWith(p));
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  let accessToken = request.cookies.get(ACCESS_TOKEN_KEY)?.value;
  const refreshTokenValue = request.cookies.get(REFRESH_TOKEN_KEY)?.value;

  // --- /client/* without any token → redirect to /auth ---
  if (pathname.startsWith("/client") && !accessToken && !refreshTokenValue) {
    return NextResponse.redirect(new URL("/auth", request.url));
  }

  // --- /auth/upload-document/* without any token → redirect to /auth ---
  if (pathname.startsWith("/auth/upload-document") && !accessToken && !refreshTokenValue) {
    return NextResponse.redirect(new URL("/auth", request.url));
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

    // Token expired → try refresh once
    if (!me && refreshTokenValue && !newTokens) {
      newTokens = await tryRefresh(refreshTokenValue);
      if (newTokens) {
        accessToken = newTokens.accessToken;
        me = await fetchMe(accessToken);
      }
    }

    // Still no user → token is invalid, clear and redirect to /auth
    if (!me) {
      if (pathname.startsWith("/auth")) {
        const res = NextResponse.next();
        return clearTokenCookies(res);
      }
      const res = NextResponse.redirect(new URL("/auth", request.url));
      return clearTokenCookies(res);
    }

    // --- User is valid, apply routing rules ---

    // Informations not filled → redirect to informations (with citizen param)
    const needsInformations =
      pathname.startsWith("/client") ||
      (pathname.startsWith("/auth/upload-document/") && !pathname.startsWith("/auth/upload-document/informations"));
    if (!me.isInformationsFilled && needsInformations) {
      const params = new URLSearchParams({ citizen: String(me.isCitizenKz) });
      const url = new URL(
        `/auth/upload-document/informations?${params.toString()}`,
        request.url
      );
      const res = NextResponse.redirect(url);
      if (newTokens) setTokenCookies(res, newTokens.accessToken, newTokens.refreshToken);
      return res;
    }

    // /client/* paths: check email, documents, citizen flow
    if (pathname.startsWith("/client")) {
      if (!me.isEmailVerified) {
        if (!me.email || me.email.trim() === "") {
          const url = new URL("/auth/registration/set-email?from=client", request.url);
          const res = NextResponse.redirect(url);
          if (newTokens) setTokenCookies(res, newTokens.accessToken, newTokens.refreshToken);
          return res;
        }
        const params = new URLSearchParams({ from: "client", email: me.email });
        const url = new URL(
          `/auth/registration/verify-email?${params.toString()}`,
          request.url
        );
        const res = NextResponse.redirect(url);
        if (newTokens) setTokenCookies(res, newTokens.accessToken, newTokens.refreshToken);
        return res;
      }

      if (!me.isDocumentsUploaded) {
        if (me.isCitizenKz === true || me.isCitizenKz === false) {
          const params = new URLSearchParams({ citizen: String(me.isCitizenKz) });
          const url = new URL(
            `/auth/upload-document/informations?${params.toString()}`,
            request.url
          );
          const res = NextResponse.redirect(url);
          if (newTokens) setTokenCookies(res, newTokens.accessToken, newTokens.refreshToken);
          return res;
        } else {
          const url = new URL("/auth/upload-document", request.url);
          const res = NextResponse.redirect(url);
          if (newTokens) setTokenCookies(res, newTokens.accessToken, newTokens.refreshToken);
          return res;
        }

      }



      const res = NextResponse.next();
      if (newTokens) setTokenCookies(res, newTokens.accessToken, newTokens.refreshToken);
      return res;
    }

    // /auth/* paths: if user is fully set up, redirect to /client/list
    if (pathname.startsWith("/auth")) {
      // /auth/upload-document/certificates — только для граждан РК (isCitizenKz === true)
      if (pathname.startsWith("/auth/upload-document/certificates") && me.isCitizenKz !== true) {
        const url = new URL("/auth/upload-document", request.url);
        const res = NextResponse.redirect(url);
        if (newTokens) setTokenCookies(res, newTokens.accessToken, newTokens.refreshToken);
        return res;
      }

      if (isAuthAllowedWithToken(pathname)) {
        const res = NextResponse.next();
        if (newTokens) setTokenCookies(res, newTokens.accessToken, newTokens.refreshToken);
        return res;
      }

      if (me.isEmailVerified) {
        const res = NextResponse.redirect(new URL("/client/list", request.url));
        if (newTokens) setTokenCookies(res, newTokens.accessToken, newTokens.refreshToken);
        return res;
      }

      const res = NextResponse.next();
      if (newTokens) setTokenCookies(res, newTokens.accessToken, newTokens.refreshToken);
      return res;
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/client/:path*", "/auth/:path*"],
};
