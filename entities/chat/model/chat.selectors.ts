import type { RootState } from "@/shared/lib/store";

export const selectChatMessages = (state: RootState) => state.chat.messages;
export const selectChatStatus = (state: RootState) => state.chat.status;
export const selectChatId = (state: RootState) => state.chat.chatId;
export const selectChatLastReadMessageId = (state: RootState) =>
  state.chat.lastReadMessageId;
export const selectChatUnreadCount = (state: RootState) =>
  state.chat.unreadCount;
