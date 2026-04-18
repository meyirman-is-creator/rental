import { getAccessToken } from "../lib/token";
import { getRestApiOrigin, readFastApiError } from "@/shared/network";

export interface RefreshTokenResponseSnake {
  access_token: string;
  refresh_token: string;
  token_type: string;
}

export async function postRefreshToken(
  refreshToken: string,
): Promise<RefreshTokenResponseSnake> {
  const res = await fetch(`${getRestApiOrigin()}/auth/refresh_token/`, {
    method: "POST",
    headers: { Authorization: `Bearer ${refreshToken}` },
  });
  if (!res.ok) throw new Error(await readFastApiError(res));
  return res.json() as Promise<RefreshTokenResponseSnake>;
}

/**
 * Authenticated fetch: Bearer access token; on 401/403 runs doRefresh() once and retries.
 */
export async function authFetch(
  url: string,
  init: RequestInit = {},
  retried = false,
): Promise<Response> {
  const token = getAccessToken();
  const headers = new Headers(init.headers);
  if (token) headers.set("Authorization", `Bearer ${token}`);
  if (
    !headers.has("Content-Type") &&
    init.body &&
    !(init.body instanceof FormData)
  ) {
    headers.set("Content-Type", "application/json");
  }

  const res = await fetch(url, { ...init, headers });

  if ((res.status === 401 || res.status === 403) && !retried) {
    try {
      const { doRefresh } = await import("../lib/refresh");
      await doRefresh();
    } catch {
      throw new Error(await readFastApiError(res));
    }
    return authFetch(url, init, true);
  }

  if (!res.ok) throw new Error(await readFastApiError(res));
  return res;
}

export async function authGetJson<T>(url: string): Promise<T> {
  const res = await authFetch(url, { method: "GET" });
  return res.json() as Promise<T>;
}

export async function authPostJson<T>(url: string, body?: unknown): Promise<T> {
  const res = await authFetch(url, {
    method: "POST",
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  if (!text) return {} as T;
  return JSON.parse(text) as T;
}

/** POST without JSON body (e.g. FastAPI routes that expect empty body). */
export async function authPostEmpty(url: string): Promise<void> {
  await authFetch(url, { method: "POST" });
}

export async function authPatchFormData(
  url: string,
  formData: FormData,
): Promise<Response> {
  return authFetch(url, { method: "PATCH", body: formData });
}
