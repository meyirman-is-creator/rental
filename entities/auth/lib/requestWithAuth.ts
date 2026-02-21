import { ClientError } from "graphql-request";
import { authGqlClient } from "@/shared/api/graphql-client";
import { doRefresh } from "./refresh";

const AUTH_ERROR_PATTERNS = [
  "Authentication required",
  "Unauthorized",
  "expired",
  "token expired",
  "access token expired",
  "jwt expired",
  "invalid token",
  "invalid_token",
  "token invalid",
  "token has expired",
];

function isAuthError(error: unknown): boolean {
  if (error instanceof ClientError && error.response) {
    if (error.response.status === 401) return true;
    const msg = (error.response.errors?.[0]?.message ?? "").toLowerCase();
    if (AUTH_ERROR_PATTERNS.some((p) => msg.includes(p.toLowerCase()))) return true;
  }
  return false;
}

/**
 * Runs an authenticated GraphQL request. On auth error (401, "expired", "token expired", etc.)
 * refreshes tokens and retries once.
 */
export async function requestWithAuth<T>(
  fn: () => Promise<T>
): Promise<T> {
  try {
    return await fn();
  } catch (error) {
    if (!isAuthError(error)) throw error;

    await doRefresh();
    return fn();
  }
}

export { authGqlClient };
