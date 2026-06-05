import type { RootState } from "@/shared/lib/store";

export const selectChatMessages = (state: RootState) => state.chat.messages;
export const selectChatStatus = (state: RootState) => state.chat.status;
export const selectChatId = (state: RootState) => state.chat.chatId;
