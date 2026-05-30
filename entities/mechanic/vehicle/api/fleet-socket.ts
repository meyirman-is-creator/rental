import { getAccessToken } from "@/entities/auth/session";
import { getWsApiOrigin } from "@/shared/network";
import type { FleetSnapshot } from "../model/types";
import type {
  MechanicFleetIncomingMessage,
  SocketStatus,
} from "../model/ws-types";
import { mapFleetSnapshot } from "./adapters";

interface ConnectOptions {
  onSnapshot: (snapshot: FleetSnapshot, timestamp: string) => void;
  onStatus?: (status: SocketStatus) => void;
}

interface SocketHandle {
  close: () => void;
}

const PING_INTERVAL_MS = 25_000;
const MAX_BACKOFF_MS = 15_000;

export function connectMechanicFleet({
  onSnapshot,
  onStatus,
}: ConnectOptions): SocketHandle {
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
    const token = getAccessToken();
    if (!token) {
      onStatus?.("disconnected");
      scheduleReconnect();
      return;
    }
    const url = `${getWsApiOrigin()}/ws/mechanic/fleet?token=${encodeURIComponent(token)}`;
    onStatus?.("connecting");
    try {
      socket = new WebSocket(url);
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
        const msg = JSON.parse(event.data) as MechanicFleetIncomingMessage;
        if (msg.type === "mechanic_fleet") {
          const snapshot = mapFleetSnapshot(
            msg.data as unknown as Record<string, unknown>,
          );
          onSnapshot(snapshot, msg.timestamp);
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
