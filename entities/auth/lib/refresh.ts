import { gqlClient } from "@/shared/api/graphql-client";
import { REFRESH_TOKEN } from "../api/auth.graphql";
import { getRefreshToken, saveTokens } from "./token";
import type { AuthTokens } from "../model/types";

const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK === "true";
const MAX_REFRESH_ATTEMPTS = 3;

let refreshPromise: Promise<AuthTokens> | null = null;

function wait(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

async function doRefreshMock(): Promise<AuthTokens> {
  const tokens: AuthTokens = {
    accessToken: "mock-access-" + Date.now(),
    refreshToken: "mock-refresh-" + Date.now(),
    tokenType: "Bearer",
  };
  saveTokens(tokens.accessToken, tokens.refreshToken);
  return tokens;
}

async function doRefreshInternal(): Promise<AuthTokens> {
  if (USE_MOCK) return doRefreshMock();

  const refresh = getRefreshToken();
  if (!refresh) {
    throw new Error("No refresh token available");
  }

  let lastError: unknown;
  for (let attempt = 0; attempt < MAX_REFRESH_ATTEMPTS; attempt++) {
    try {
      const data = await gqlClient.request<{ refreshToken: AuthTokens }>(
        REFRESH_TOKEN,
        { refreshToken: refresh }
      );
      const tokens = data.refreshToken;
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
