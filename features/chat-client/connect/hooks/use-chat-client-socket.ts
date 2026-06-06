"use client";

import { useCallback, useEffect, useRef } from "react";
import { useAppDispatch, useAppSelector } from "@/shared/lib/hooks";
import {
  clearChatClient,
  enqueueClientOutgoingMessage,
  markClientMessageFailed,
  receiveClientServerMessage,
  selectChatClientMessages,
  setChatClientId,
  setChatClientStatus,
  type ChatClientConnectionStatus,
} from "@/entities/chat-client";
import {
  connectChatClientSocket,
  type ChatClientSocketHandle,
} from "../lib/chat-client-socket";

function uuid(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `cm-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

interface UseChatClientSocketReturn {
  sendMessage: (text: string, clientMessageId?: string) => string | null;
  retryMessage: (clientMessageId: string) => void;
}

export function useChatClientSocket(): UseChatClientSocketReturn {
  const dispatch = useAppDispatch();
  const socketRef = useRef<ChatClientSocketHandle | null>(null);
  const statusRef = useRef<ChatClientConnectionStatus>("idle");
  const messages = useAppSelector(selectChatClientMessages);
  const messagesRef = useRef(messages);
  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  useEffect(() => {
    let didBecomeReadyOnce = false;
    const handle = connectChatClientSocket({
      onStatus: (s) => {
        statusRef.current = s;
        dispatch(setChatClientStatus(s));
        if (s === "ready") {
          if (didBecomeReadyOnce) {
            const pending = messagesRef.current.filter(
              (m) => m.sender === "user" && m.status !== "sent",
            );
            for (const m of pending) {
              handle.send({
                action: "message",
                text: m.body,
                client_message_id: m.clientMessageId,
              });
            }
          }
          didBecomeReadyOnce = true;
        }
      },
      onReady: (chatId) => {
        dispatch(setChatClientId(chatId));
      },
      onServerMessage: (m) => {
        dispatch(
          receiveClientServerMessage({
            id: m.id,
            body: m.body,
            sender: m.sender,
            senderName: m.senderName,
            imageUrl: m.imageUrl,
            voiceDurationSeconds: m.voiceDurationSeconds,
            sentAt: m.sentAt,
            clientMessageId: m.clientMessageId,
          }),
        );
      },
      onError: (reason, clientMessageId) => {
        if (clientMessageId) {
          dispatch(markClientMessageFailed({ clientMessageId, reason }));
        }
      },
    });
    socketRef.current = handle;
    return () => {
      handle.close();
      socketRef.current = null;
      dispatch(clearChatClient());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const sendMessage = useCallback(
    (text: string, clientMessageId?: string): string | null => {
      const trimmed = text.trim();
      if (!trimmed) return null;
      const cid = clientMessageId ?? uuid();
      dispatch(
        enqueueClientOutgoingMessage({
          clientMessageId: cid,
          body: trimmed,
          sentAt: new Date().toISOString(),
        }),
      );
      const ok = socketRef.current?.send({
        action: "message",
        text: trimmed,
        client_message_id: cid,
      });
      if (!ok) {
        dispatch(
          markClientMessageFailed({
            clientMessageId: cid,
            reason: "socket_not_ready",
          }),
        );
      }
      return cid;
    },
    [dispatch],
  );

  const retryMessage = useCallback(
    (clientMessageId: string) => {
      const msg = messagesRef.current.find(
        (m) => m.clientMessageId === clientMessageId,
      );
      if (!msg) return;
      sendMessage(msg.body, clientMessageId);
    },
    [sendMessage],
  );

  return { sendMessage, retryMessage };
}
