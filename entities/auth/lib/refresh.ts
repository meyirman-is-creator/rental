import { getRefreshToken, saveTokens } from "./token";
import { postRefreshToken } from "@/shared/api/rest-client";
import type { AuthTokens } from "../model/types";

const MAX_REFRESH_ATTEMPTS = 3;

let refreshPromise: Promise<AuthTokens> | null = null;

function wait(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

async function doRefreshInternal(): Promise<AuthTokens> {
  const refresh = getRefreshToken();
  if (!refresh) {
    throw new Error("No refresh token available");
  }

  let lastError: unknown;
  for (let attempt = 0; attempt < MAX_REFRESH_ATTEMPTS; attempt++) {
    try {
      const data = await postRefreshToken(refresh);
      const tokens: AuthTokens = {
        accessToken: data.access_token,
        refreshToken: data.refresh_token,
        tokenType: data.token_type,
      };
      saveTokens(tokens.accessToken, tokens.refreshToken);
      return tokens;
    } catch (err) {
      lastError = err;
      if (attempt < MAX_REFRESH_ATTEMPTS - 1) {
        await wait(500 * (attempt + 1));
      }
    }
  }
  throw lastError;
}

/**
 * Refresh access token using refresh token from cookies.
 * Retries up to 3 times with backoff. De-duplicates concurrent calls
 * so multiple parallel requests share the same refresh attempt.
 */
export async function doRefresh(): Promise<AuthTokens> {
  if (refreshPromise) return refreshPromise;

  refreshPromise = doRefreshInternal().finally(() => {
    refreshPromise = null;
  });

  return refreshPromise;
}
