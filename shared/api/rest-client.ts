import { getAccessToken } from "@/entities/auth/lib/token";

export function getRestApiOrigin(): string {
  const raw =
    process.env.NEXT_PUBLIC_API_BASE_URL ?? "https://api.azvmotors.kz/";
  return raw.replace(/\/?$/, "");
}

export async function readFastApiError(res: Response): Promise<string> {
  let detail = res.statusText;
  try {
    const json = (await res.json()) as { detail?: unknown };
    const d = json.detail;
    if (typeof d === "string") detail = d;
    else if (Array.isArray(d))
      detail = d
        .map((x) => (typeof x === "string" ? x : JSON.stringify(x)))
        .join("; ");
    else if (d != null) detail = JSON.stringify(d);
  } catch {
    /* keep statusText */
  }
  return detail;
}

/** No Authorization header — for login / verify / public POST. */
export async function publicFetch(
  url: string,
  init: RequestInit = {},
): Promise<Response> {
  const headers = new Headers(init.headers);
  if (!headers.has("Content-Type") && init.body && !(init.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }
  const res = await fetch(url, { ...init, headers });
  if (!res.ok) throw new Error(await readFastApiError(res));
  return res;
}

export async function publicPostJson<T>(url: string, body: unknown): Promise<T> {
  const res = await publicFetch(url, {
    method: "POST",
    body: JSON.stringify(body),
  });
  return res.json() as Promise<T>;
}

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
/** Exported for callers that need response headers (e.g. Date) alongside JSON body. */
export async function authFetch(
  url: string,
  init: RequestInit = {},
  retried = false,
): Promise<Response> {
  const token = getAccessToken();
  const headers = new Headers(init.headers);
  if (token) headers.set("Authorization", `Bearer ${token}`);
  if (!headers.has("Content-Type") && init.body && !(init.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  const res = await fetch(url, { ...init, headers });

  if ((res.status === 401 || res.status === 403) && !retried) {
    try {
      const { doRefresh } = await import("@/entities/auth/lib/refresh");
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
