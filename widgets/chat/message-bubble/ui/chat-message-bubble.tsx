"use client";

import { AlertCircle, RefreshCw } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ChatMessage } from "@/entities/chat";
import styles from "./chat-message-bubble.module.scss";

interface Props {
  message: ChatMessage;
  onRetry?: (clientMessageId: string) => void;
}

function formatTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function ChatMessageBubble({ message, onRetry }: Props) {
  const t = useTranslations("mechanicChat");

  const isOwn = message.sender === "user";
  const role: "own" | "ai" | "manager" =
    message.sender === "user"
      ? "own"
      : message.sender === "manager"
        ? "manager"
        : "ai";

  // И AI, и менеджер представляются одинаково — как «AZV Motors поддержка».
  // Пользователь видит единый бренд, без различия «бот vs человек».
  const senderLabel =
    role === "ai" || role === "manager" ? t("senderSupport") : null;

  return (
    <div className={`${styles.row} ${styles[`row_${role}`]}`}>
      <div className={`${styles.bubble} ${styles[`bubble_${role}`]}`}>
        {senderLabel ? (
          <span className={styles.sender}>{senderLabel}</span>
        ) : null}

        {message.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={message.imageUrl}
            alt=""
            className={styles.image}
            loading="lazy"
          />
        ) : null}

        {message.body ? (
          <p className={styles.body}>{message.body}</p>
        ) : null}

        {message.voiceDurationSeconds != null ? (
          <span className={styles.voiceNote}>
            {t("voiceNote", { seconds: message.voiceDurationSeconds })}
          </span>
        ) : null}

        <span className={styles.meta}>
          <span className={styles.time}>{formatTime(message.sentAt)}</span>
          {isOwn && message.status === "sending" ? (
            <span className={styles.status}>{t("statusSending")}</span>
          ) : null}
          {isOwn && message.status === "failed" ? (
            <button
              type="button"
              className={styles.retryBtn}
              onClick={() =>
                onRetry?.(message.clientMessageId)
              }
            >
              <AlertCircle size={12} aria-hidden />
              <span>{t("statusFailed")}</span>
              <RefreshCw size={12} aria-hidden />
            </button>
          ) : null}
        </span>
      </div>
    </div>
  );
}
