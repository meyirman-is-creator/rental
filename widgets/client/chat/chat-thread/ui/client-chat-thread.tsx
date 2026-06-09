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
  /** id'шники сообщений, которые пришли уже после открытия чата (live-сессия). */
  newIds?: ReadonlySet<string>;
  /** Подпись разделителя «Новые сообщения». */
  newDividerLabel?: string;
}

export function ClientChatThread({
  messages,
  onRetry,
  newIds,
  newDividerLabel,
}: Props) {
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

  // Разделитель рисуем строго перед первой «новой» репликой подряд: классический
  // паттерн мессенджеров, без шума на каждом отдельном сообщении.
  let dividerShown = false;
  const firstNewIdx = newIds && newIds.size > 0
    ? messages.findIndex((m) => m.id != null && newIds.has(m.id))
    : -1;

  return (
    <div className={styles.thread}>
      {messages.map((m, i) => {
        const prev = messages[i - 1];
        const sameSenderAsPrev = prev && prev.sender === m.sender;
        const showDivider = i === firstNewIdx && !dividerShown;
        if (showDivider) dividerShown = true;
        return (
          <div key={m.clientMessageId} className={styles.cluster}>
            {showDivider ? (
              <div className={styles.newDivider} role="separator">
                <span className={styles.newDividerLabel}>
                  {newDividerLabel ?? "Новые"}
                </span>
              </div>
            ) : null}
            <div
              className={`${styles.row} ${
                sameSenderAsPrev && !showDivider ? styles.rowDense : ""
              }`}
            >
              <ClientChatMessageBubble message={m} onRetry={onRetry} />
            </div>
          </div>
        );
      })}
      <div ref={bottomRef} />
    </div>
  );
}
