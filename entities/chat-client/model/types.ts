/**
 * Дубликат `entities/chat/model/types.ts` для клиентского чата.
 * Намеренно не реюзаем — если контракт диалога потребует расхождений
 * между клиентом и механиком, их можно вводить здесь независимо.
 */

export type ChatClientSender = "user" | "ai_assistant" | "manager";

export type ChatClientConnectionStatus =
  | "idle"
  | "connecting"
  | "ready"
  | "reconnecting"
  | "auth_error"
  | "closed";

export interface ChatClientMessage {
  id: string | null;
  clientMessageId: string;
  sender: ChatClientSender;
  senderName: string | null;
  body: string;
  imageUrl: string | null;
  voiceDurationSeconds: number | null;
  sentAt: string;
  status: "sending" | "sent" | "failed";
  errorReason: string | null;
}

export interface ChatClientErrorPayload {
  reason: string;
  clientMessageId: string | null;
}
