// Контракт `GET /api/v2/mechanic-inspections/{id}/events`.
// Бэк отдаёт append-only timeline осмотра — нам нужно последнее
// `command_sent` с `give_key`/`take_key`, чтобы восстановить состояние
// «ключ выдан/скрыт» на пульте при перезаходе.

import type { ManualCommand } from "@/entities/mechanic/inspection/flow";

export type InspectionEventType =
  | "accepted"
  | "contract_signed"
  | "photo_uploaded"
  | "command_sent"
  | "command_failed"
  | "started"
  | "completed"
  | "cancelled";

export interface InspectionEventPayload {
  command?: ManualCommand | string;
  trigger?: string;
  reason?: string;
  sequence?: string;
  [key: string]: unknown;
}

export interface InspectionEvent {
  id: string;
  type: InspectionEventType | string;
  actorUserId: string;
  payload: InspectionEventPayload;
  createdAt: string | null;
}
