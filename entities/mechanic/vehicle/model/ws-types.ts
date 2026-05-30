import type { FleetSnapshot } from "./types";

export type SocketStatus = "connecting" | "open" | "disconnected";

export interface MechanicFleetServerMessage {
  type: "mechanic_fleet";
  data: FleetSnapshot;
  timestamp: string;
}

export interface MechanicFleetPongMessage {
  type: "pong";
  timestamp: string;
}

export interface MechanicFleetErrorMessage {
  type: "error";
  message: string;
  timestamp: string;
}

export type MechanicFleetIncomingMessage =
  | MechanicFleetServerMessage
  | MechanicFleetPongMessage
  | MechanicFleetErrorMessage;
