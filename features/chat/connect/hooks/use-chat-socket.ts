"use client";

import { useCallback, useEffect, useRef } from "react";
import { useAppDispatch, useAppSelector } from "@/shared/lib/hooks";
import {
  clearChat,
  enqueueOutgoingMessage,
  markMessageFailed,
  receiveServerMessage,
  selectChatMessages,
  setChatId,
  setChatStatus,
  type ChatConnectionStatus,
} from "@/entities/chat";
import {
  connectChatSocket,
  type ChatSocketHandle,
} from "../lib/chat-socket";

function uuid(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `cm-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

interface UseChatSocketReturn {
  /** Send (or retry — pass the same clientMessageId) a message. */
  sendMessage: (text: string, clientMessageId?: string) => string | null;
  /** Retry a failed message in-place. */
  retryMessage: (clientMessageId: string) => void;
}

export function useChatSocket(): UseChatSocketReturn {
  const dispatch = useAppDispatch();
  const socketRef = useRef<ChatSocketHandle | null>(null);
  const statusRef = useRef<ChatConnectionStatus>("idle");
  // Снимок сообщений в ref — чтобы реконнект мог переотправить незаподтверждённые.
  const messages = useAppSelector(selectChatMessages);
  const messagesRef = useRef(messages);
  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  // Соединение поднимаем ровно один раз на маунт страницы /chat.
  useEffect(() => {
    let didBecomeReadyOnce = false;
    const handle = connectChatSocket({
      onStatus: (s) => {
        statusRef.current = s;
        dispatch(setChatStatus(s));
        // После реконнекта переотправляем все «sending» и «failed».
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
        dispatch(setChatId(chatId));
      },
      onServerMessage: (m) => {
        dispatch(
          receiveServerMessage({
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
          dispatch(markMessageFailed({ clientMessageId, reason }));
        }
      },
    });
    socketRef.current = handle;
    return () => {
      handle.close();
      socketRef.current = null;
      dispatch(clearChat());
    };
    // dispatch стабилен, чат — singleton.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const sendMessage = useCallback(
    (text: string, clientMessageId?: string): string | null => {
      const trimmed = text.trim();
      if (!trimmed) return null;
      const cid = clientMessageId ?? uuid();
      dispatch(
        enqueueOutgoingMessage({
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
        // Не дошло до сокета — пометим failed; ретрай при онлайне сделает onStatus="ready".
        dispatch(
          markMessageFailed({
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
