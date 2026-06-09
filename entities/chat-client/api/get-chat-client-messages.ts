/**
 * REST-клиент `GET /api/app/chat/messages` — пагинированная история чата
 * текущего пользователя плюс read-маркер (`last_read_message_id`) и счётчик
 * непрочитанных от AI/менеджера. Заменяет deprecated `/app/chat/history`.
 */

import { getAccessToken } from "@/entities/auth/session";
import { getAiAgentOrigin } from "@/shared/network";
import type { ChatClientMessage } from "../model/types";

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

interface RawMessagesResponse {
  chat_id?: unknown;
  items?: unknown;
  total_count?: unknown;
  has_more?: unknown;
  last_read_message_id?: unknown;
  unread_count?: unknown;
}

export interface ChatClientMessagesResult {
  chatId: string | null;
  messages: ChatClientMessage[];
  totalCount: number;
  hasMore: boolean;
  lastReadMessageId: string | null;
  unreadCount: number;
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

function mapMessage(raw: RawMessage): ChatClientMessage | null {
  const id = str(raw.id);
  const senderRaw = str(raw.sender);
  if (!id) return null;
  const sender =
    senderRaw === "user" ||
    senderRaw === "ai_assistant" ||
    senderRaw === "manager"
      ? senderRaw
      : "ai_assistant";
  const clientMessageId = str(raw.channel_message_id) ?? `srv:${id}`;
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

export async function fetchClientChatMessages(
  options: { limit?: number; offset?: number; signal?: AbortSignal } = {},
): Promise<ChatClientMessagesResult> {
  const token = getAccessToken();
  if (!token) {
    return {
      chatId: null,
      messages: [],
      totalCount: 0,
      hasMore: false,
      lastReadMessageId: null,
      unreadCount: 0,
    };
  }
  const { limit = 50, offset = 0, signal } = options;
  const url = new URL(`${getAiAgentOrigin()}/app/chat/messages`);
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
    throw new Error(`chat messages: ${res.status}`);
  }
  const raw = (await res.json()) as RawMessagesResponse;
  const rawItems = Array.isArray(raw.items) ? (raw.items as RawMessage[]) : [];
  const messages: ChatClientMessage[] = [];
  for (const item of rawItems) {
    const m = mapMessage(item);
    if (m) messages.push(m);
  }
  return {
    chatId: str(raw.chat_id),
    messages,
    totalCount: num(raw.total_count) ?? messages.length,
    hasMore: Boolean(raw.has_more),
    lastReadMessageId: str(raw.last_read_message_id),
    unreadCount: Math.max(0, num(raw.unread_count) ?? 0),
  };
}
