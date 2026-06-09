import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type {
  ChatConnectionStatus,
  ChatMessage,
  ChatSender,
} from "./types";

interface ChatState {
  chatId: string | null;
  status: ChatConnectionStatus;
  /** Ordered list of messages, oldest first. */
  messages: ChatMessage[];
  /** Map clientMessageId -> message index for O(1) updates. */
  byClientId: Record<string, number>;
  lastReadMessageId: string | null;
  unreadCount: number;
}

const initialState: ChatState = {
  chatId: null,
  status: "idle",
  messages: [],
  byClientId: {},
  lastReadMessageId: null,
  unreadCount: 0,
};

interface ServerMessage {
  id: string;
  body: string;
  sender: ChatSender;
  senderName: string | null;
  imageUrl: string | null;
  voiceDurationSeconds: number | null;
  sentAt: string;
  /** Optional — server can echo our client_message_id back. */
  clientMessageId?: string | null;
}

function rebuildIndex(messages: ChatMessage[]): Record<string, number> {
  const idx: Record<string, number> = {};
  messages.forEach((m, i) => {
    idx[m.clientMessageId] = i;
  });
  return idx;
}

const chatSlice = createSlice({
  name: "chat",
  initialState,
  reducers: {
    setChatStatus(state, action: PayloadAction<ChatConnectionStatus>) {
      state.status = action.payload;
    },
    setChatId(state, action: PayloadAction<string>) {
      state.chatId = action.payload;
    },
    clearChat(state) {
      state.chatId = null;
      state.status = "idle";
      state.messages = [];
      state.byClientId = {};
      state.lastReadMessageId = null;
      state.unreadCount = 0;
    },
    setChatReadMarker(
      state,
      action: PayloadAction<{
        lastReadMessageId: string | null;
        unreadCount: number;
      }>,
    ) {
      state.lastReadMessageId = action.payload.lastReadMessageId;
      state.unreadCount = Math.max(0, action.payload.unreadCount);
    },
    /**
     * Optimistic add. Renders immediately while the server is still processing.
     * Sender is always "user" for these.
     */
    enqueueOutgoingMessage(
      state,
      action: PayloadAction<{
        clientMessageId: string;
        body: string;
        sentAt: string;
      }>,
    ) {
      const { clientMessageId, body, sentAt } = action.payload;
      // Если уже есть с тем же clientMessageId — перезаписываем статус (retry).
      const existingIdx = state.byClientId[clientMessageId];
      if (existingIdx != null) {
        state.messages[existingIdx] = {
          ...state.messages[existingIdx],
          body,
          status: "sending",
          errorReason: null,
        };
        return;
      }
      const msg: ChatMessage = {
        id: null,
        clientMessageId,
        sender: "user",
        senderName: null,
        body,
        imageUrl: null,
        voiceDurationSeconds: null,
        sentAt,
        status: "sending",
        errorReason: null,
      };
      state.messages.push(msg);
      state.byClientId[clientMessageId] = state.messages.length - 1;
    },
    /**
     * Reconcile an incoming message.created event with optimistic state.
     *  - Если sender=user и есть оптимистическое с таким же текстом и status=sending,
     *    мерджим (выставляем id + status=sent).
     *  - Иначе добавляем как новое сообщение.
     */
    receiveServerMessage(state, action: PayloadAction<ServerMessage>) {
      const incoming = action.payload;
      // 0) Дедуп по серверному id — если сообщение уже в треде (например,
      //    пришло из истории через REST), просто обновляем поля и выходим.
      //    Иначе history + WS будут двоить одно и то же.
      const existingByIdIdx = state.messages.findIndex(
        (m) => m.id != null && m.id === incoming.id,
      );
      if (existingByIdIdx !== -1) {
        const existing = state.messages[existingByIdIdx];
        state.messages[existingByIdIdx] = {
          ...existing,
          body: incoming.body,
          sender: incoming.sender,
          senderName: incoming.senderName,
          imageUrl: incoming.imageUrl,
          voiceDurationSeconds: incoming.voiceDurationSeconds,
          sentAt: incoming.sentAt,
          status: "sent",
          errorReason: null,
        };
        return;
      }
      // 1) Сопоставление по client_message_id если есть.
      if (incoming.clientMessageId) {
        const idx = state.byClientId[incoming.clientMessageId];
        if (idx != null) {
          state.messages[idx] = {
            ...state.messages[idx],
            id: incoming.id,
            body: incoming.body,
            sender: incoming.sender,
            senderName: incoming.senderName,
            imageUrl: incoming.imageUrl,
            voiceDurationSeconds: incoming.voiceDurationSeconds,
            sentAt: incoming.sentAt,
            status: "sent",
            errorReason: null,
          };
          return;
        }
      }
      // 2) Сопоставление эха пользователя по тексту, если это user-сообщение.
      if (incoming.sender === "user") {
        const pendingIdx = state.messages.findIndex(
          (m) =>
            m.sender === "user" &&
            m.status === "sending" &&
            m.body.trim() === incoming.body.trim(),
        );
        if (pendingIdx !== -1) {
          const oldClientId = state.messages[pendingIdx].clientMessageId;
          state.messages[pendingIdx] = {
            ...state.messages[pendingIdx],
            id: incoming.id,
            body: incoming.body,
            senderName: incoming.senderName,
            imageUrl: incoming.imageUrl,
            voiceDurationSeconds: incoming.voiceDurationSeconds,
            sentAt: incoming.sentAt,
            status: "sent",
            errorReason: null,
          };
          // Индекс мог не измениться, но обновим карту если client_id отличается.
          if (incoming.clientMessageId && incoming.clientMessageId !== oldClientId) {
            delete state.byClientId[oldClientId];
            state.byClientId[incoming.clientMessageId] = pendingIdx;
            state.messages[pendingIdx].clientMessageId =
              incoming.clientMessageId;
          }
          return;
        }
      }
      // 3) Новое сообщение (ai/manager или user без оптимистического матча).
      const msg: ChatMessage = {
        id: incoming.id,
        clientMessageId: incoming.clientMessageId ?? `srv:${incoming.id}`,
        sender: incoming.sender,
        senderName: incoming.senderName,
        body: incoming.body,
        imageUrl: incoming.imageUrl,
        voiceDurationSeconds: incoming.voiceDurationSeconds,
        sentAt: incoming.sentAt,
        status: "sent",
        errorReason: null,
      };
      state.messages.push(msg);
      state.byClientId[msg.clientMessageId] = state.messages.length - 1;
    },
    markMessageFailed(
      state,
      action: PayloadAction<{ clientMessageId: string; reason: string }>,
    ) {
      const { clientMessageId, reason } = action.payload;
      const idx = state.byClientId[clientMessageId];
      if (idx == null) return;
      const msg = state.messages[idx];
      if (msg.status === "sent") return;
      state.messages[idx] = {
        ...msg,
        status: "failed",
        errorReason: reason,
      };
    },
    /** Replace state with a freshly loaded list (e.g. from history REST). */
    setMessages(state, action: PayloadAction<ChatMessage[]>) {
      state.messages = action.payload;
      state.byClientId = rebuildIndex(state.messages);
    },
  },
});

export const {
  setChatStatus,
  setChatId,
  clearChat,
  setChatReadMarker,
  enqueueOutgoingMessage,
  receiveServerMessage,
  markMessageFailed,
  setMessages,
} = chatSlice.actions;

export default chatSlice.reducer;
