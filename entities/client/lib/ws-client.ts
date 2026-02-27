import { createClient, Client } from "graphql-ws";

const WS_URL =
  process.env.NEXT_PUBLIC_GRAPHQL_WS_URL ??
  "wss://graphql.azvmotors.kz/graphql";

let client: Client | null = null;

export function getWsClient(): Client {
  if (!client) {
    client = createClient({
      url: WS_URL,
      shouldRetry: () => true,
      retryAttempts: Infinity,
      retryWait: async (retries) => {
        const jitter = Math.random() * 1000;
        const delay = Math.min(1000 * 2 ** retries, 30_000) + jitter;
        await new Promise((r) => setTimeout(r, delay));
      },
    });
  }
  return client;
}

export function destroyWsClient() {
  if (client) {
    client.dispose();
    client = null;
  }
}
