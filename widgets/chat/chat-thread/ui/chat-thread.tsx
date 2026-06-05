"use client";

import { useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import { MessageCircle } from "lucide-react";
import type { ChatMessage } from "@/entities/chat";
import { ChatMessageBubble } from "../../message-bubble";
import styles from "./chat-thread.module.scss";

interface Props {
  messages: ChatMessage[];
  onRetry?: (clientMessageId: string) => void;
}

export function ChatThread({ messages, onRetry }: Props) {
  const t = useTranslations("mechanicChat");
  const bottomRef = useRef<HTMLDivElement | null>(null);

  // При новом сообщении мягко скроллим к низу.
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
            <ChatMessageBubble message={m} onRetry={onRetry} />
          </div>
        );
      })}
      <div ref={bottomRef} />
    </div>
  );
}
