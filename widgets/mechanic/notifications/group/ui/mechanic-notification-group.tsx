"use client";

import React, { useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import type {
  MechanicNotificationGroup as MechanicNotificationGroupType,
  MechanicNotificationItem,
} from "@/entities/mechanic/notification/list";
import { MechanicNotificationCard } from "@/widgets/mechanic/notifications/card";
import styles from "./mechanic-notification-group.module.scss";

function normalizeBody(s: string): string {
  return s.replace(/\s+/g, " ").trim();
}

interface MechanicNotificationGroupProps {
  group: MechanicNotificationGroupType;
  renderIcon: (item: MechanicNotificationItem) => ReactNode;
  getCategoryLabel: (item: MechanicNotificationItem) => string;
  formatTime: (isoDate: string) => string;
  moreLabel: (extra: number) => string;
  hideLabel: string;
}

export function MechanicNotificationGroup({
  group,
  renderIcon,
  getCategoryLabel,
  formatTime,
  moreLabel,
  hideLabel,
}: MechanicNotificationGroupProps) {
  const [open, setOpen] = useState(false);
  const extra = group.items.length - 1;
  const hasUnread = group.items.some((i) => !i.isRead);
  const compact = extra > 0 && !open;

  const clusterClasses = [styles.cluster];
  if (hasUnread) clusterClasses.push(styles.clusterWithUnreadShadow);

  const topClasses = [styles.clusterTop];
  topClasses.push(extra > 0 ? styles.clusterTopMulti : styles.clusterTopSingle);

  return (
    <div className={clusterClasses.join(" ")}>
      {hasUnread ? <div className={styles.unreadRail} aria-hidden /> : null}

      <div className={topClasses.join(" ")}>
        <MechanicNotificationCard
          item={group.head}
          categoryLabel={getCategoryLabel(group.head)}
          time={formatTime(group.head.sentAt)}
          icon={renderIcon(group.head)}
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
            className={`${styles.chev} ${open ? styles.chevOpen : ""}`}
            aria-hidden
          />
        </button>
      ) : null}

      {extra > 0 && open ? (
        <div className={styles.expanded}>
          {group.items.slice(1).map((item, i, arr) => {
            const rowClasses = [styles.compactRow];
            if (i < arr.length - 1) {
              rowClasses.push(styles.compactRowWithBorder);
            }
            return (
              <div key={item.id} className={rowClasses.join(" ")}>
                <span
                  className={`${styles.bullet} ${item.isRead ? styles.bulletRead : styles.bulletUnread}`}
                  aria-hidden
                />
                <p
                  className={styles.compactBody}
                  title={normalizeBody(item.body)}
                >
                  {normalizeBody(item.body)}
                </p>
                <span className={styles.compactTime}>
                  {formatTime(item.sentAt)}
                </span>
              </div>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
