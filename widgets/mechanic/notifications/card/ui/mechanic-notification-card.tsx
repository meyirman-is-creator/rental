"use client";

import React, { type ReactNode } from "react";
import type {
  MechanicNotificationCategory,
  MechanicNotificationItem,
} from "@/entities/mechanic/notification/list";
import styles from "./mechanic-notification-card.module.scss";

interface CategoryMeta {
  bg: string;
  fg: string;
  chipColor: string;
}

const CATEGORY_META: Record<MechanicNotificationCategory, CategoryMeta> = {
  inspection: {
    bg: "var(--accent-tint)",
    fg: "var(--accent)",
    chipColor: "var(--accent)",
  },
  delivery: {
    bg: "var(--success-soft)",
    fg: "var(--success)",
    chipColor: "var(--success)",
  },
  system: {
    bg: "var(--surface-2)",
    fg: "var(--text-2)",
    chipColor: "var(--text-2)",
  },
};

interface MechanicNotificationCardProps {
  item: MechanicNotificationItem;
  categoryLabel: string;
  time: string;
  icon: ReactNode;
  embedded?: boolean;
  compact?: boolean;
  expanded?: boolean;
}

export function MechanicNotificationCard({
  item,
  categoryLabel,
  time,
  icon,
  embedded = false,
  compact = false,
  expanded = false,
}: MechanicNotificationCardProps) {
  const meta = CATEGORY_META[item.category] ?? CATEGORY_META.system;

  const cardClasses = [styles.card];
  if (item.isRead && !embedded) cardClasses.push(styles.cardRead);
  if (embedded) cardClasses.push(styles.cardEmbedded);
  if (item.isImportant) cardClasses.push(styles.cardImportant);

  const titleClasses = [styles.title];
  if (compact && !expanded) titleClasses.push(styles.titleCompact);
  if (expanded) titleClasses.push(styles.titleExpanded);

  const textClasses = [styles.text];
  if (compact && !expanded) textClasses.push(styles.textCompact);
  if (expanded) textClasses.push(styles.textExpanded);

  return (
    <article className={cardClasses.join(" ")} aria-label={item.title}>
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
          {!item.isRead ? (
            <span className={styles.dot} aria-label="unread" />
          ) : null}
          <span className={styles.time}>{time}</span>
        </div>

        <h3 className={titleClasses.join(" ")}>{item.title}</h3>
        <p className={textClasses.join(" ")}>{item.body}</p>
      </div>
    </article>
  );
}
