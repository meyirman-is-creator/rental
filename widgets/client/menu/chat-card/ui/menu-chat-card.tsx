"use client";

import Link from "next/link";
import { MessageCircle, ChevronRight } from "lucide-react";
import clsx from "clsx";
import styles from "./menu-chat-card.module.scss";

interface Props {
  label: string;
  /** Подстрока: превью последнего сообщения или заглушка. */
  subtitle: string | null;
  /** Сколько непрочитанных сообщений от AI/менеджера. */
  unreadCount: number;
  /** Сообщение от пользователя — у превью префикс «Вы:» уже встроен снаружи. */
  emptyHint: string;
  unreadLabel: string;
  href?: string;
}

export function MenuChatCard({
  label,
  subtitle,
  unreadCount,
  emptyHint,
  unreadLabel,
  href = "/client/chat",
}: Props) {
  const hasUnread = unreadCount > 0;
  const trimmedSubtitle = subtitle?.trim() || null;
  // Заглушку показываем строго когда нет ни одного сообщения: для непустого
  // чата всегда рендерим текст последнего сообщения, даже если он короткий.
  const showPlaceholder = trimmedSubtitle === null;
  return (
    <Link
      href={href}
      className={clsx(styles.card, hasUnread && styles.cardActive)}
      aria-label={label}
    >
      <span className={styles.icon} aria-hidden>
        <MessageCircle size={22} strokeWidth={1.8} />
        {hasUnread ? <span className={styles.iconPulse} /> : null}
      </span>
      <span className={styles.body}>
        <span className={styles.header}>
          <span className={styles.label}>{label}</span>
          {hasUnread ? (
            <span className={styles.badge}>
              {unreadLabel} {unreadCount}
            </span>
          ) : null}
        </span>
        <span
          className={clsx(styles.preview, showPlaceholder && styles.previewEmpty)}
        >
          {trimmedSubtitle ?? emptyHint}
        </span>
      </span>
      <span className={styles.chevron} aria-hidden>
        <ChevronRight size={18} strokeWidth={1.8} />
      </span>
    </Link>
  );
}
