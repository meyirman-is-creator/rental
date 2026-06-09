"use client";

import React, { type ReactNode } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import styles from "./menu-list.module.scss";

export type MenuListItem = {
  label: string;
  href: string;
  icon: ReactNode;
  /** Подстрока под названием (например, превью последнего сообщения чата). */
  subtitle?: ReactNode;
  /** Доп. текст справа от названия (баланс, счётчик). */
  trailing?: ReactNode;
};

export function MenuList({ items }: { items: MenuListItem[] }) {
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
