"use client";

import React from "react";
import clsx from "clsx";
import type {
  NotificationTab,
  NotificationTabKey,
} from "@/entities/client/notification/list";
import styles from "./notifications-tabs.module.scss";

interface NotificationsTabsProps {
  tabs: NotificationTab[];
  activeKey: NotificationTabKey;
  onChange: (key: NotificationTabKey) => void;
  labelFor: (key: NotificationTabKey) => string;
  /** Не показывать табы с нулевым счётчиком (кроме all / unread / important). */
  hideEmpty?: boolean;
}

const ALWAYS_VISIBLE: ReadonlySet<NotificationTabKey> = new Set<NotificationTabKey>([
  "all",
  "unread",
  "important",
]);

export function NotificationsTabs({
  tabs,
  activeKey,
  onChange,
  labelFor,
  hideEmpty = true,
}: NotificationsTabsProps) {
  const visible = tabs.filter(
    (t) => !hideEmpty || ALWAYS_VISIBLE.has(t.key) || t.count > 0,
  );

  return (
    <div className={styles.scroll}>
      <div className={styles.row}>
        {visible.map((tab) => {
          const active = tab.key === activeKey;
          return (
            <button
              key={tab.key}
              type="button"
              className={clsx(styles.chip, active && styles.chipActive)}
              onClick={() => onChange(tab.key)}
              aria-pressed={active}
            >
              <span className={styles.label}>{labelFor(tab.key)}</span>
              <span
                className={clsx(styles.count, active && styles.countActive)}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
