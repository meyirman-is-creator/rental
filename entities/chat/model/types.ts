export type ChatSender = "user" | "ai_assistant" | "manager";

export type ChatConnectionStatus =
  | "idle"
  | "connecting"
  | "ready"
  | "reconnecting"
  | "auth_error"
  | "closed";

/**
 * Унифицированное сообщение в треде.
 *  - Серверные сообщения приходят как `message.created` (sender: user|ai|manager).
 *  - Локально-оптимистические (только что отправленные с фронта) хранятся
 *    с `status="sending"` до прихода эха.
 *  - При неудаче перевода в очередь — `status="failed"`, можно ретраить.
 */
export interface ChatMessage {
  /** Server message id (uuid); для оптимистичных ещё нет — null. */
  id: string | null;
  /** Idempotency key. Стабилен между ретраями того же логического сообщения. */
  clientMessageId: string;
  sender: ChatSender;
  senderName: string | null;
  body: string;
  imageUrl: string | null;
  voiceDurationSeconds: number | null;
  sentAt: string;
  status: "sending" | "sent" | "failed";
  errorReason: string | null;
}

export interface ChatErrorPayload {
  reason: string;
  clientMessageId: string | null;
}
