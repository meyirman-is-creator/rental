import { readFastApiError } from "./errors";

/** No Authorization header — for login / verify / public POST. */
export async function publicFetch(
  url: string,
  init: RequestInit = {},
): Promise<Response> {
  const headers = new Headers(init.headers);
  if (
    !headers.has("Content-Type") &&
    init.body &&
    !(init.body instanceof FormData)
  ) {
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

export async function publicGetJson<T>(
  url: string,
  init: RequestInit = {},
): Promise<T> {
  const res = await publicFetch(url, { ...init, method: "GET" });
  return res.json() as Promise<T>;
}
