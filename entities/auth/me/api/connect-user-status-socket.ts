/**
 * WebSocket-клиент к `/ws/auth/user/status`.
 *
 * Бэкенд (azv_motors_backend_v2) шлёт `{type:"user_status", data: <payload /user/me>}`
 * при каждом изменении статуса заявки/гаранта/ролей. Подключение:
 *   - авторизация по `?token=<JWT>` (тот же токен, что в REST);
 *   - 25-секундный ping/pong;
 *   - exp-backoff reconnect с потолком 15 c;
 *   - закрытие с кодом 4401 трактуется как "auth_error" и отключает reconnect.
 *
 * Сам клиент не знает про Redux — диспатчит вызывающий код в обработчике
 * `onMessage(raw)`. См. `features/client/common/status-banner/hooks/use-user-status-sync.ts`.
 */

import { getAccessToken } from "@/entities/auth/session";
import { getWsApiOrigin } from "@/shared/network";

const WS_PATH = "/ws/auth/user/status";
const PING_INTERVAL_MS = 25_000;
const MAX_BACKOFF_MS = 15_000;
const RE_AUTH_CLOSE_CODE = 4401;

export interface UserStatusSocketHandlers {
  /** Сырая `data` из сообщения `{type:"user_status", data}`. */
  onMessage: (data: Record<string, unknown>) => void;
  /** Сетевые/статусные события — необязательны, нужны только для логов. */
  onStatus?: (
    status: "connecting" | "ready" | "reconnecting" | "auth_error" | "closed",
  ) => void;
}

export interface UserStatusSocketHandle {
  close: () => void;
}

function safeParse<T>(raw: string): T | null {
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function connectUserStatusSocket(
  handlers: UserStatusSocketHandlers,
): UserStatusSocketHandle {
  let socket: WebSocket | null = null;
  let pingTimer: ReturnType<typeof setInterval> | null = null;
  let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  let attempt = 0;
  let closedByUser = false;

  const setStatus = (
    s: "connecting" | "ready" | "reconnecting" | "auth_error" | "closed",
  ) => handlers.onStatus?.(s);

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
    setStatus("reconnecting");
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
      setStatus("auth_error");
      return;
    }

    const url = `${getWsApiOrigin()}${WS_PATH}?token=${encodeURIComponent(token)}`;
    setStatus("connecting");

    try {
      socket = new WebSocket(url);
    } catch {
      scheduleReconnect();
      return;
    }

    socket.onopen = () => {
      attempt = 0;
      setStatus("ready");
      pingTimer = setInterval(() => {
        try {
          socket?.send(JSON.stringify({ type: "ping" }));
        } catch {
          /* socket мог уйти в closing — игнорируем */
        }
      }, PING_INTERVAL_MS);
    };

    socket.onmessage = (event) => {
      if (typeof event.data !== "string") return;
      const evt = safeParse<{ type?: string; data?: unknown }>(event.data);
      if (!evt) return;
      if (evt.type !== "user_status") return;
      if (evt.data && typeof evt.data === "object") {
        handlers.onMessage(evt.data as Record<string, unknown>);
      }
    };

    socket.onerror = () => {
      // Реальные ошибки придут в onclose с кодом — здесь нечего делать.
    };

    socket.onclose = (event) => {
      clearTimers();
      socket = null;
      if (event.code === RE_AUTH_CLOSE_CODE) {
        closedByUser = true;
        setStatus("auth_error");
        return;
      }
      if (closedByUser) {
        setStatus("closed");
        return;
      }
      scheduleReconnect();
    };
  };

  open();

  return {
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
      setStatus("closed");
    },
  };
}
