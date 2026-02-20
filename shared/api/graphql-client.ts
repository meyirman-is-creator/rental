import { GraphQLClient } from "graphql-request";
import { getAccessToken } from "@/entities/auth/lib/token";

const GRAPHQL_URL =
  process.env.NEXT_PUBLIC_GRAPHQL_URL ?? "https://graphql.azvmotors.kz/graphql";

export function createGraphQLClient(token?: string | null): GraphQLClient {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  const resolvedToken = token ?? getAccessToken();
  if (resolvedToken) {
    headers["Authorization"] = `Bearer ${resolvedToken}`;
  }

  return new GraphQLClient(GRAPHQL_URL, { headers });
}

export const gqlClient = new GraphQLClient(GRAPHQL_URL, {
  headers: { "Content-Type": "application/json" },
});
