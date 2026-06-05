"use client";

import React, { type ReactNode } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import styles from "./mechanic-menu-list.module.scss";

export interface MechanicMenuListItem {
  label: string;
  href: string;
  icon: ReactNode;
  /** Subtitle under the label (e.g. last chat message preview). */
  subtitle?: ReactNode;
  trailing?: ReactNode;
}

export function MechanicMenuList({ items }: { items: MechanicMenuListItem[] }) {
  return (
    <nav className={styles.menuCard}>
      {items.map((item, index) => (
        <Link
          key={`${item.href}-${item.label}-${index}`}
          href={item.href}
          className={styles.menuItem}
        >
          <span className={styles.menuIcon}>{item.icon}</span>
          <span className={styles.menuText}>
            <span className={styles.menuLabel}>{item.label}</span>
            {item.subtitle != null ? (
              <span className={styles.menuSubtitle}>{item.subtitle}</span>
            ) : null}
          </span>
          {item.trailing != null ? (
            <span className={styles.menuTrailing}>{item.trailing}</span>
          ) : null}
          <ChevronRight
            size={18}
            strokeWidth={1.8}
            className={styles.menuChevron}
            aria-hidden
          />
        </Link>
      ))}
    </nav>
  );
}
