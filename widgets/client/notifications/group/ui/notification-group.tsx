"use client";

import React, { useState, type ReactNode } from "react";
import clsx from "clsx";
import { ChevronDown } from "lucide-react";
import type {
  NotificationGroup as NotificationGroupType,
  NotificationItem,
} from "@/entities/client/notification/list";
import { NotificationCard } from "@/widgets/client/notifications/card";
import styles from "./notification-group.module.scss";

function normalizeBody(s: string): string {
  return s.replace(/\s+/g, " ").trim();
}

interface NotificationGroupProps {
  group: NotificationGroupType;
  renderIcon: (item: NotificationItem) => ReactNode;
  getCategoryLabel: (item: NotificationItem) => string;
  formatTime: (isoDate: string) => string;
  formatAmountChip: (item: NotificationItem) => string | null;
  moreLabel: (extra: number) => string;
  hideLabel: string;
}

export function NotificationGroup({
  group,
  renderIcon,
  getCategoryLabel,
  formatTime,
  formatAmountChip,
  moreLabel,
  hideLabel,
}: NotificationGroupProps) {
  const [open, setOpen] = useState(false);
  const extra = group.items.length - 1;
  const hasUnread = group.items.some((i) => !i.isRead);
  const compact = extra > 0 && !open;

  return (
    <div
      className={clsx(styles.cluster, hasUnread && styles.clusterWithUnreadShadow)}
    >
      {hasUnread ? <div className={styles.unreadRail} aria-hidden /> : null}

      <div
        className={clsx(
          styles.clusterTop,
          extra > 0 ? styles.clusterTopMulti : styles.clusterTopSingle,
        )}
      >
        <NotificationCard
          item={group.head}
          categoryLabel={getCategoryLabel(group.head)}
          time={formatTime(group.head.sentAt)}
          icon={renderIcon(group.head)}
          amountChip={formatAmountChip(group.head)}
          embedded
          compact={compact}
          expanded={extra === 0 || open}
        />
      </div>

      {extra > 0 ? (
        <button
          type="button"
          className={styles.toggle}
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
        >
          <span className={styles.multi}>×{group.items.length}</span>
          <span className={styles.toggleLabel}>
            {open ? hideLabel : moreLabel(extra)}
          </span>
          <div className={styles.toggleSpacer} />
          <ChevronDown
            size={18}
            strokeWidth={1.8}
            className={clsx(styles.chev, open && styles.chevOpen)}
            aria-hidden
          />
        </button>
      ) : null}

      {extra > 0 && open ? (
        <div className={styles.expanded}>
          {group.items.slice(1).map((item, i, arr) => (
            <div
              key={item.id}
              className={clsx(
                styles.compactRow,
                i < arr.length - 1 && styles.compactRowWithBorder,
              )}
            >
              <span
                className={clsx(
                  styles.bullet,
                  item.isRead ? styles.bulletRead : styles.bulletUnread,
                )}
                aria-hidden
              />
              <p className={styles.compactBody} title={normalizeBody(item.body)}>
                {normalizeBody(item.body)}
              </p>
              <span className={styles.compactTime}>
                {formatTime(item.sentAt)}
              </span>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
