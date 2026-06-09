/**
 * REST-клиент `POST /api/app/chat/messages/read` — отмечает чат прочитанным
 * до переданного `message_id` (или до последнего сообщения, если id не указан).
 * Используется на странице `/mechanic/chat` при открытии и после получения
 * новых сообщений от AI/менеджера, пока экран открыт.
 */

import { getAccessToken } from "@/entities/auth/session";
import { getAiAgentOrigin } from "@/shared/network";

interface RawMarkReadResponse {
  chat_id?: unknown;
  last_read_message_id?: unknown;
  unread_count?: unknown;
}

export interface ChatReadMarker {
  chatId: string | null;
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

export async function markAppChatRead(
  options: { messageId?: string; signal?: AbortSignal } = {},
): Promise<ChatReadMarker | null> {
  const token = getAccessToken();
  if (!token) return null;
  const url = `${getAiAgentOrigin()}/app/chat/messages/read`;
  const body: Record<string, string> = {};
  if (options.messageId) body.message_id = options.messageId;

  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
    signal: options.signal,
  });
  if (!res.ok) {
    throw new Error(`mark chat read: ${res.status}`);
  }
  const raw = (await res.json()) as RawMarkReadResponse;
  return {
    chatId: str(raw.chat_id),
    lastReadMessageId: str(raw.last_read_message_id),
    unreadCount: Math.max(0, num(raw.unread_count) ?? 0),
  };
}
