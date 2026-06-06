"use client";

import { useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import { MessageCircle } from "lucide-react";
import type { ChatClientMessage } from "@/entities/chat-client";
import { ClientChatMessageBubble } from "../../message-bubble";
import styles from "./client-chat-thread.module.scss";

interface Props {
  messages: ChatClientMessage[];
  onRetry?: (clientMessageId: string) => void;
}

export function ClientChatThread({ messages, onRetry }: Props) {
  const t = useTranslations("clientChat");
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: "smooth", block: "end" });
    }
  }, [messages.length]);

  if (messages.length === 0) {
    return (
      <div className={styles.empty}>
        <MessageCircle size={48} strokeWidth={1.4} aria-hidden />
        <h2 className={styles.emptyTitle}>{t("emptyTitle")}</h2>
        <p className={styles.emptyHint}>{t("emptyHint")}</p>
      </div>
    );
  }

  return (
    <div className={styles.thread}>
      {messages.map((m, i) => {
        const prev = messages[i - 1];
        const sameSenderAsPrev = prev && prev.sender === m.sender;
        return (
          <div
            key={m.clientMessageId}
            className={`${styles.row} ${sameSenderAsPrev ? styles.rowDense : ""}`}
          >
            <ClientChatMessageBubble message={m} onRetry={onRetry} />
          </div>
        );
      })}
      <div ref={bottomRef} />
    </div>
  );
}
