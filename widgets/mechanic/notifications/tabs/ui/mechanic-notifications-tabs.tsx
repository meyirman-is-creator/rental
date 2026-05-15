"use client";

import React from "react";
import type {
  MechanicNotificationTab,
  MechanicNotificationTabKey,
} from "@/entities/mechanic/notification/list";
import styles from "./mechanic-notifications-tabs.module.scss";

interface MechanicNotificationsTabsProps {
  tabs: MechanicNotificationTab[];
  activeKey: MechanicNotificationTabKey;
  onChange: (key: MechanicNotificationTabKey) => void;
  labelFor: (key: MechanicNotificationTabKey) => string;
  hideEmpty?: boolean;
}

const ALWAYS_VISIBLE: ReadonlySet<MechanicNotificationTabKey> = new Set<
  MechanicNotificationTabKey
>(["all", "unread", "important"]);

export function MechanicNotificationsTabs({
  tabs,
  activeKey,
  onChange,
  labelFor,
  hideEmpty = true,
}: MechanicNotificationsTabsProps) {
  const visible = tabs.filter(
    (t) => !hideEmpty || ALWAYS_VISIBLE.has(t.key) || t.count > 0,
  );

  return (
    <div className={styles.scroll}>
      <div className={styles.row}>
        {visible.map((tab) => {
          const active = tab.key === activeKey;
          const classes = [styles.chip];
          if (active) classes.push(styles.chipActive);
          return (
            <button
              key={tab.key}
              type="button"
              className={classes.join(" ")}
              onClick={() => onChange(tab.key)}
              aria-pressed={active}
            >
              <span className={styles.label}>{labelFor(tab.key)}</span>
              <span
                className={`${styles.count} ${active ? styles.countActive : ""}`}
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
