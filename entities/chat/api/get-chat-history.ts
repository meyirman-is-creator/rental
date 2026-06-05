import { getAccessToken } from "@/entities/auth/session";
import { getAiAgentOrigin } from "@/shared/network";
import type { ChatMessage } from "../model/types";

interface RawMessage {
  id?: unknown;
  chat_id?: unknown;
  body?: unknown;
  sender?: unknown;
  sender_name?: unknown;
  image_url?: unknown;
  voice_channel_media_id?: unknown;
  voice_duration_seconds?: unknown;
  sent_at?: unknown;
  created_at?: unknown;
  channel_message_id?: unknown;
}

interface RawHistoryResponse {
  chat_id?: unknown;
  items?: unknown;
  total_count?: unknown;
  has_more?: unknown;
}

export interface ChatHistoryResult {
  chatId: string | null;
  messages: ChatMessage[];
  totalCount: number;
  hasMore: boolean;
}

function str(v: unknown): string | null {
  if (v == null) return null;
  return typeof v === "string" ? v : String(v);
}

function num(v: unknown): number | null {
  if (v == null) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

function mapMessage(raw: RawMessage): ChatMessage | null {
  const id = str(raw.id);
  const senderRaw = str(raw.sender);
  if (!id) return null;
  const sender =
    senderRaw === "user" || senderRaw === "ai_assistant" || senderRaw === "manager"
      ? senderRaw
      : "ai_assistant";
  // Без серверного client_message_id для исторических сообщений используем srv:id —
  // тот же приём, что в receiveServerMessage slice'а.
  const clientMessageId =
    str(raw.channel_message_id) ?? `srv:${id}`;
  return {
    id,
    clientMessageId,
    sender,
    senderName: str(raw.sender_name),
    body: str(raw.body) ?? "",
    imageUrl: str(raw.image_url),
    voiceDurationSeconds: num(raw.voice_duration_seconds),
    sentAt: str(raw.sent_at) ?? str(raw.created_at) ?? new Date().toISOString(),
    status: "sent",
    errorReason: null,
  };
}

/**
 * Загружает историю чата текущего пользователя.
 *
 * Вызывается один раз при открытии экрана `/mechanic/chat` ДО подключения WS,
 * чтобы пользователь сразу увидел переписку без «пустого» состояния.
 * Сервер: `GET /app/chat/history` в azv-ai-agent (auth — тот же JWT, что
 * передаётся в `?token=` к WS).
 */
export async function fetchAppChatHistory(
  options: { limit?: number; offset?: number; signal?: AbortSignal } = {},
): Promise<ChatHistoryResult> {
  const token = getAccessToken();
  if (!token) {
    return { chatId: null, messages: [], totalCount: 0, hasMore: false };
  }
  const { limit = 50, offset = 0, signal } = options;
  const url = new URL(`${getAiAgentOrigin()}/app/chat/history`);
  url.searchParams.set("limit", String(limit));
  url.searchParams.set("offset", String(offset));

  const res = await fetch(url.toString(), {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/json",
    },
    signal,
  });
  if (!res.ok) {
    throw new Error(`chat history: ${res.status}`);
  }
  const raw = (await res.json()) as RawHistoryResponse;
  const rawItems = Array.isArray(raw.items) ? (raw.items as RawMessage[]) : [];
  const messages: ChatMessage[] = [];
  for (const item of rawItems) {
    const m = mapMessage(item);
    if (m) messages.push(m);
  }
  return {
    chatId: str(raw.chat_id),
    messages,
    totalCount: num(raw.total_count) ?? messages.length,
    hasMore: Boolean(raw.has_more),
  };
}
