"use client";

import { useTranslations } from "next-intl";
import type { ChatClientConnectionStatus } from "@/entities/chat-client";
import styles from "./client-chat-status-indicator.module.scss";

interface Props {
  status: ChatClientConnectionStatus;
}

export function ClientChatStatusIndicator({ status }: Props) {
  const t = useTranslations("clientChat.status");

  const tone: "ok" | "warn" | "err" =
    status === "ready"
      ? "ok"
      : status === "connecting" || status === "reconnecting"
        ? "warn"
        : status === "auth_error" || status === "closed"
          ? "err"
          : "warn";

  const label =
    status === "ready"
      ? t("ready")
      : status === "connecting"
        ? t("connecting")
        : status === "reconnecting"
          ? t("reconnecting")
          : status === "auth_error"
            ? t("authError")
            : status === "closed"
              ? t("closed")
              : t("idle");

  return (
    <span className={`${styles.chip} ${styles[`chip_${tone}`]}`}>
      <span className={styles.dot} aria-hidden />
      {label}
    </span>
  );
}
