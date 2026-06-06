/**
 * Дубликат `features/chat/connect/lib/chat-socket.ts` — собственный
 * WebSocket-клиент для клиентского чата, чтобы поведение клиента и
 * механика можно было разводить независимо.
 */

import { getAccessToken } from "@/entities/auth/session";
import { getAiAgentWsOrigin } from "@/shared/network";

const WS_PATH = "/ws/app/chat";
const PING_INTERVAL_MS = 25_000;
const MAX_BACKOFF_MS = 15_000;
const RE_AUTH_CLOSE_CODE = 4401;

export interface ChatClientServerMessage {
  id: string;
  body: string;
  sender: "user" | "ai_assistant" | "manager";
  senderName: string | null;
  imageUrl: string | null;
  voiceDurationSeconds: number | null;
  sentAt: string;
  clientMessageId: string | null;
}

export interface ChatClientSocketHandlers {
  onReady: (chatId: string) => void;
  onServerMessage: (message: ChatClientServerMessage) => void;
  onError: (reason: string, clientMessageId: string | null) => void;
  onStatus: (
    status: "connecting" | "ready" | "reconnecting" | "auth_error" | "closed",
  ) => void;
}

export interface OutgoingChatClientCommand {
  action: "message";
  text: string;
  client_message_id: string;
}

export interface ChatClientSocketHandle {
  send: (cmd: OutgoingChatClientCommand) => boolean;
  close: () => void;
}

function safeParse<T>(raw: string): T | null {
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function num(v: unknown): number | null {
  if (v == null) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

function str(v: unknown): string | null {
  return typeof v === "string" ? v : v == null ? null : String(v);
}

interface RawMessage {
  id?: unknown;
  body?: unknown;
  sender?: unknown;
  sender_name?: unknown;
  image_url?: unknown;
  voice_duration_seconds?: unknown;
  sent_at?: unknown;
  client_message_id?: unknown;
}

function mapServerMessage(
  raw: RawMessage,
): ChatClientServerMessage | null {
  const id = str(raw.id);
  const sender = str(raw.sender);
  if (!id || sender == null) return null;
  if (
    sender !== "user" &&
    sender !== "ai_assistant" &&
    sender !== "manager"
  ) {
    return null;
  }
  return {
    id,
    body: str(raw.body) ?? "",
    sender,
    senderName: str(raw.sender_name),
    imageUrl: str(raw.image_url),
    voiceDurationSeconds: num(raw.voice_duration_seconds),
    sentAt: str(raw.sent_at) ?? new Date().toISOString(),
    clientMessageId: str(raw.client_message_id),
  };
}

export function connectChatClientSocket(
  handlers: ChatClientSocketHandlers,
): ChatClientSocketHandle {
  let socket: WebSocket | null = null;
  let pingTimer: ReturnType<typeof setInterval> | null = null;
  let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  let attempt = 0;
  let closedByUser = false;
  let isReady = false;

  const clearTimers = () => {
    if (pingTimer) {
      clearInterval(pingTimer);
      pingTimer = null;
    }
    if (reconnectTimer) {
      clearTimeout(reconnectTimer);
      reconnectTimer = null;
    }
  };

  const scheduleReconnect = () => {
    if (closedByUser || reconnectTimer) return;
    handlers.onStatus("reconnecting");
    const delay = Math.min(1000 * Math.pow(2, attempt), MAX_BACKOFF_MS);
    attempt += 1;
    reconnectTimer = setTimeout(() => {
      reconnectTimer = null;
      open();
    }, delay);
  };

  const open = () => {
    if (closedByUser) return;
    const token = getAccessToken();
    if (!token) {
      handlers.onStatus("auth_error");
      return;
    }

    const url = `${getAiAgentWsOrigin()}${WS_PATH}?token=${encodeURIComponent(token)}`;
    handlers.onStatus("connecting");
    isReady = false;

    try {
      socket = new WebSocket(url);
    } catch {
      scheduleReconnect();
      return;
    }

    socket.onopen = () => {
      attempt = 0;
      pingTimer = setInterval(() => {
        try {
          socket?.send(JSON.stringify({ action: "ping" }));
        } catch {
          /* ignore */
        }
      }, PING_INTERVAL_MS);
    };

    socket.onmessage = (event) => {
      if (typeof event.data !== "string") return;
      const evt = safeParse<{ type: string; payload?: unknown }>(event.data);
      if (!evt || typeof evt.type !== "string") return;

      switch (evt.type) {
        case "system.ready": {
          const payload = evt.payload as { chat_id?: unknown } | undefined;
          const chatId = str(payload?.chat_id);
          if (chatId) {
            isReady = true;
            handlers.onStatus("ready");
            handlers.onReady(chatId);
          }
          return;
        }
        case "message.created": {
          const payload = evt.payload as
            | { message?: RawMessage }
            | undefined;
          const raw = payload?.message;
          if (!raw) return;
          const mapped = mapServerMessage(raw);
          if (mapped) handlers.onServerMessage(mapped);
          return;
        }
        case "error": {
          const payload = evt.payload as
            | { reason?: unknown; client_message_id?: unknown }
            | undefined;
          handlers.onError(
            str(payload?.reason) ?? "unknown_error",
            str(payload?.client_message_id),
          );
          return;
        }
        case "chat.upsert":
        default:
          return;
      }
    };

    socket.onerror = () => {
      // Реальные ошибки придут в onclose с кодом.
    };

    socket.onclose = (event) => {
      clearTimers();
      socket = null;
      isReady = false;
      if (event.code === RE_AUTH_CLOSE_CODE) {
        handlers.onStatus("auth_error");
        return;
      }
      if (closedByUser) {
        handlers.onStatus("closed");
        return;
      }
      scheduleReconnect();
    };
  };

  open();

  return {
    send: (cmd) => {
      if (!socket || socket.readyState !== WebSocket.OPEN || !isReady) {
        return false;
      }
      try {
        socket.send(JSON.stringify(cmd));
        return true;
      } catch {
        return false;
      }
    },
    close: () => {
      closedByUser = true;
      clearTimers();
      if (socket) {
        try {
          socket.close(1000);
        } catch {
          /* ignore */
        }
        socket = null;
      }
      handlers.onStatus("closed");
    },
  };
}
