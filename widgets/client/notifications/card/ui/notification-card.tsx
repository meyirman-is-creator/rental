"use client";

import React from "react";
import clsx from "clsx";
import type { ReactNode } from "react";
import type { NotificationItem } from "@/entities/client/notification/list";
import { getCategoryMeta } from "@/entities/client/notification/list";
import styles from "./notification-card.module.scss";

interface NotificationCardProps {
  item: NotificationItem;
  /** Отформатированная метка категории (мини-лейбл над title). */
  categoryLabel: string;
  /** Отформатированное время HH:MM. */
  time: string;
  icon: ReactNode;
  /** Отформатированный текст для правого чипа (например "+ 743 925 ₸"). */
  amountChip?: string | null;
  /** Внутри кластерной карточки: без внешней рамки и фона страницы. */
  embedded?: boolean;
  /** Один визуальный ряд у заголовка/текста (свёрнутый кластер). */
  compact?: boolean;
  /** Без обрезки: заголовок и описание целиком (раскрытый кластер). */
  expanded?: boolean;
}

export function NotificationCard({
  item,
  categoryLabel,
  time,
  icon,
  amountChip,
  embedded = false,
  compact = false,
  expanded = false,
}: NotificationCardProps) {
  const meta = getCategoryMeta(item.category);
  const amountSign = item.meta.amountSign;

  return (
    <article
      className={clsx(
        styles.card,
        item.isRead && !embedded && styles.cardRead,
        embedded && styles.cardEmbedded,
      )}
      aria-label={item.title}
    >
      <div
        className={styles.icon}
        style={{ background: meta.bg, color: meta.fg }}
        aria-hidden
      >
        {icon}
      </div>

      <div className={styles.body}>
        <div className={styles.topRow}>
          <span
            className={styles.category}
            style={{ color: meta.chipColor }}
          >
            {categoryLabel}
          </span>
          {!item.isRead && (
            <span className={styles.dot} aria-label="unread" />
          )}
          <span className={styles.time}>{time}</span>
        </div>

        <h3
          className={clsx(
            styles.title,
            compact && !expanded && styles.titleCompact,
            expanded && styles.titleExpanded,
          )}
        >
          {item.title}
        </h3>
        <p
          className={clsx(
            styles.text,
            compact && !expanded && styles.textCompact,
            expanded && styles.textExpanded,
          )}
        >
          {item.body}
        </p>

        {amountChip ? (
          <div
            className={clsx(
              styles.amount,
              amountSign === "negative"
                ? styles.amountNeg
                : styles.amountPos,
            )}
          >
            {amountChip}
          </div>
        ) : null}
      </div>
    </article>
  );
}
