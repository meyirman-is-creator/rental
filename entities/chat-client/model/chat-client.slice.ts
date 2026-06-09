/**
 * Дубликат `entities/chat/model/chat.slice.ts` — собственный reducer
 * для клиентского чата, лежит в state.chatClient.
 */

import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type {
  ChatClientConnectionStatus,
  ChatClientMessage,
  ChatClientSender,
} from "./types";

interface ChatClientState {
  chatId: string | null;
  status: ChatClientConnectionStatus;
  messages: ChatClientMessage[];
  byClientId: Record<string, number>;
  lastReadMessageId: string | null;
  unreadCount: number;
}

const initialState: ChatClientState = {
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
  sender: ChatClientSender;
  senderName: string | null;
  imageUrl: string | null;
  voiceDurationSeconds: number | null;
  sentAt: string;
  clientMessageId?: string | null;
}

function rebuildIndex(
  messages: ChatClientMessage[],
): Record<string, number> {
  const idx: Record<string, number> = {};
  messages.forEach((m, i) => {
    idx[m.clientMessageId] = i;
  });
  return idx;
}

const chatClientSlice = createSlice({
  name: "chatClient",
  initialState,
  reducers: {
    setChatClientStatus(
      state,
      action: PayloadAction<ChatClientConnectionStatus>,
    ) {
      state.status = action.payload;
    },
    setChatClientId(state, action: PayloadAction<string>) {
      state.chatId = action.payload;
    },
    clearChatClient(state) {
      state.chatId = null;
      state.status = "idle";
      state.messages = [];
      state.byClientId = {};
      state.lastReadMessageId = null;
      state.unreadCount = 0;
    },
    setChatClientReadMarker(
      state,
      action: PayloadAction<{
        lastReadMessageId: string | null;
        unreadCount: number;
      }>,
    ) {
      state.lastReadMessageId = action.payload.lastReadMessageId;
      state.unreadCount = Math.max(0, action.payload.unreadCount);
    },
    enqueueClientOutgoingMessage(
      state,
      action: PayloadAction<{
        clientMessageId: string;
        body: string;
        sentAt: string;
      }>,
    ) {
      const { clientMessageId, body, sentAt } = action.payload;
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
      const msg: ChatClientMessage = {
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
    receiveClientServerMessage(state, action: PayloadAction<ServerMessage>) {
      const incoming = action.payload;
      // 0) Дедуп по серверному id — история + WS не должны двоить сообщения.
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
      // 1) Сопоставление по client_message_id.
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
      // 2) Сопоставление эха пользователя по тексту.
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
          if (
            incoming.clientMessageId &&
            incoming.clientMessageId !== oldClientId
          ) {
            delete state.byClientId[oldClientId];
            state.byClientId[incoming.clientMessageId] = pendingIdx;
            state.messages[pendingIdx].clientMessageId =
              incoming.clientMessageId;
          }
          return;
        }
      }
      // 3) Новое сообщение.
      const msg: ChatClientMessage = {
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
    markClientMessageFailed(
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
    setClientMessages(state, action: PayloadAction<ChatClientMessage[]>) {
      state.messages = action.payload;
      state.byClientId = rebuildIndex(state.messages);
    },
  },
});

export const {
  setChatClientStatus,
  setChatClientId,
  clearChatClient,
  setChatClientReadMarker,
  enqueueClientOutgoingMessage,
  receiveClientServerMessage,
  markClientMessageFailed,
  setClientMessages,
} = chatClientSlice.actions;

export default chatClientSlice.reducer;
