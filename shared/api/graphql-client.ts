import { GraphQLClient } from "graphql-request";
import { getAccessToken } from "@/entities/auth/lib/token";

const GRAPHQL_URL =
  process.env.NEXT_PUBLIC_GRAPHQL_URL ?? "https://graphql.azvmotors.kz/graphql";

/**
 * Public client — no auth token.
 * For unauthenticated operations (sendCode, verifyCode, refreshToken).
 */
export const gqlClient = new GraphQLClient(GRAPHQL_URL, {
  headers: { "Content-Type": "application/json" },
});

/**
 * Authenticated client — adds Bearer token on every request via requestMiddleware.
 * For all operations that require auth (getMe, signContract, setCitizenKz, etc.).
 */
export const authGqlClient = new GraphQLClient(GRAPHQL_URL, {
  headers: { "Content-Type": "application/json" },
  requestMiddleware: (request) => {
    const token = getAccessToken();
    if (token) {
      const headers = new Headers(request.headers as HeadersInit);
      headers.set("Authorization", `Bearer ${token}`);
      return { ...request, headers };
    }
    return request;
  },
});
