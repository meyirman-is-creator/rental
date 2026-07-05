import { getAccessToken } from "@/entities/auth/session";
import { getWsApiOrigin } from "@/shared/network";
import type {
  CarPosition,
  CarPositionsServerMessage,
  CarPositionsSocketStatus,
} from "../model/positions-ws-types";

interface ConnectOptions {
  onSnapshot: (cars: CarPosition[]) => void;
  onStatus?: (status: CarPositionsSocketStatus) => void;
}

interface SocketHandle {
  close: () => void;
}

const PING_INTERVAL_MS = 25_000;
const MAX_BACKOFF_MS = 15_000;

export function connectCarPositions({
  onSnapshot,
  onStatus,
}: ConnectOptions): SocketHandle {
  // Собираем URL при КАЖДОМ open() — реконнект после token-refresh'а
  // (401 в REST) подтянет свежий cookie сам. Бэк обрабатывает битый или
  // отсутствующий токен fail-open: сокет всё равно живёт и отдаёт полный
  // снапшот, поэтому падать от отсутствия токена нельзя.
  const buildUrl = (): string => {
    const base = `${getWsApiOrigin()}/ws/cars/positions`;
    const token = getAccessToken();
    return token ? `${base}?token=${encodeURIComponent(token)}` : base;
  };

  let socket: WebSocket | null = null;
  let pingTimer: ReturnType<typeof setInterval> | null = null;
  let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  let attempt = 0;
  let closedByUser = false;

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
    const delay = Math.min(1000 * Math.pow(2, attempt), MAX_BACKOFF_MS);
    attempt += 1;
    reconnectTimer = setTimeout(() => {
      reconnectTimer = null;
      open();
    }, delay);
  };

  const open = () => {
    if (closedByUser) return;
    onStatus?.("connecting");
    try {
      socket = new WebSocket(buildUrl());
    } catch {
      onStatus?.("disconnected");
      scheduleReconnect();
      return;
    }

    socket.onopen = () => {
      attempt = 0;
      onStatus?.("open");
      pingTimer = setInterval(() => {
        try {
          socket?.send(JSON.stringify({ type: "ping" }));
        } catch {
          /* ignore */
        }
      }, PING_INTERVAL_MS);
    };

    socket.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data) as CarPositionsServerMessage;
        if (msg.type === "car_positions") {
          onSnapshot(msg.data.cars ?? []);
        }
      } catch {
        /* ignore malformed payloads */
      }
    };

    socket.onerror = () => {
      onStatus?.("disconnected");
    };

    socket.onclose = () => {
      clearTimers();
      socket = null;
      onStatus?.("disconnected");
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
    },
  };
}
