export type {
  ChatClientMessage,
  ChatClientSender,
  ChatClientConnectionStatus,
  ChatClientErrorPayload,
} from "./model/types";
export {
  default as chatClientReducer,
  setChatClientStatus,
  setChatClientId,
  clearChatClient,
  setChatClientReadMarker,
  enqueueClientOutgoingMessage,
  receiveClientServerMessage,
  markClientMessageFailed,
  setClientMessages,
} from "./model/chat-client.slice";
export {
  selectChatClientMessages,
  selectChatClientStatus,
  selectChatClientId,
  selectChatClientLastReadMessageId,
  selectChatClientUnreadCount,
} from "./model/chat-client.selectors";
export {
  fetchClientChatMessages,
  type ChatClientMessagesResult,
} from "./api/get-chat-client-messages";
export {
  markChatClientRead,
  type ChatClientReadMarker,
} from "./api/mark-chat-client-read";
