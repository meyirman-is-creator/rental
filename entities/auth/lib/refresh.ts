import { gqlClient } from "@/shared/api/graphql-client";
import { REFRESH_TOKEN } from "../api/auth.graphql";
import { getRefreshToken, saveTokens } from "./token";
import type { AuthTokens } from "../model/types";

/**
 * Refresh access token using refresh token from cookies.
 * Saves new tokens to cookies. Call when access token is expired or invalid.
 */
export async function doRefresh(): Promise<AuthTokens> {
  const refresh = getRefreshToken();
  if (!refresh) {
    throw new Error("No refresh token available");
  }

  const data = await gqlClient.request<{ refreshToken: AuthTokens }>(
    REFRESH_TOKEN,
    { refreshToken: refresh }
  );
  const tokens = data.refreshToken;
  saveTokens(tokens.accessToken, tokens.refreshToken);
  return tokens;
}
