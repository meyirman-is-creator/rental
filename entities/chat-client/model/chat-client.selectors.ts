import type { RootState } from "@/shared/lib/store";

export const selectChatClientMessages = (state: RootState) =>
  state.chatClient.messages;
export const selectChatClientStatus = (state: RootState) =>
  state.chatClient.status;
export const selectChatClientId = (state: RootState) => state.chatClient.chatId;
