"use client";

import React, { type ReactNode } from "react";
import Link from "next/link";
import { MdChevronRight } from "react-icons/md";
import styles from "./menu-list.module.scss";

export type MenuListItem = {
  label: string;
  href: string;
  icon: ReactNode;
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
          <span className={styles.menuLabel}>{item.label}</span>
          {item.trailing != null ? (
            <span className={styles.menuTrailing}>{item.trailing}</span>
          ) : null}
          <MdChevronRight
            size={20}
            className={styles.menuChevron}
            aria-hidden
          />
        </Link>
      ))}
    </nav>
  );
}
