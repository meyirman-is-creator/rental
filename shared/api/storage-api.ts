import { getAccessToken } from "@/entities/auth/lib/token";
import { doRefresh } from "@/entities/auth/lib/refresh";

const API_BASE =
  process.env.NEXT_PUBLIC_API_V1_PREFIX ?? "https://graphql.azvmotors.kz/";

const UPLOAD_URL = `${API_BASE}api/v1/storage/upload`;
const DELETE_URL = `${API_BASE}api/v1/storage/delete`;

export interface UploadFileResult {
  id: string;
  url: string;
  file_name: string;
  size: number;
  content_type: string;
}

async function authFetch(
  url: string,
  init: RequestInit,
  retried = false,
): Promise<Response> {
  const token = getAccessToken();
  const headers = new Headers(init.headers as HeadersInit);
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const res = await fetch(url, { ...init, headers });

  if ((res.status === 401 || res.status === 403) && !retried) {
    try {
      await doRefresh();
    } catch {
      throw new Error(res.statusText || "Unauthorized");
    }
    return authFetch(url, init, true);
  }

  if (!res.ok) {
    let detail: string;
    try {
      const json = await res.json();
      detail = json.detail ?? JSON.stringify(json);
    } catch {
      detail = res.statusText;
    }
    throw new Error(detail);
  }

  return res;
}

const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK === "true";

let _mockApi: typeof import("./storage-api.mock") | null = null;
function getMockApi() {
  if (!_mockApi) _mockApi = require("./storage-api.mock");
  return _mockApi!;
}

export async function uploadFile(
  file: File,
  folder = "documents",
): Promise<UploadFileResult> {
  if (USE_MOCK) return getMockApi().uploadFile(file, folder);

  const body = new FormData();
  body.append("file", file);
  body.append("folder", folder);

  const res = await authFetch(UPLOAD_URL, { method: "POST", body });
  return res.json();
}

export async function deleteFile(url: string): Promise<void> {
  if (USE_MOCK) return getMockApi().deleteFile(url);

  await authFetch(DELETE_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url }),
  });
}
