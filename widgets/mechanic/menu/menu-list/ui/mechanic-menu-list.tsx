"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { PiCaretRightBold } from "react-icons/pi";
import styles from "./mechanic-menu-list.module.scss";

export interface MechanicMenuListItem {
  label: string;
  href: string;
  icon: ReactNode;
  trailing?: ReactNode;
}

export function MechanicMenuList({ items }: { items: MechanicMenuListItem[] }) {
  return (
    <nav className={styles.list}>
      {items.map((item, index) => (
        <Link
          key={`${item.href}-${index}`}
          href={item.href}
          className={styles.item}
        >
          <span className={styles.icon}>{item.icon}</span>
          <span className={styles.label}>{item.label}</span>
          {item.trailing != null ? (
            <span className={styles.trailing}>{item.trailing}</span>
          ) : null}
          <PiCaretRightBold size={16} className={styles.chevron} aria-hidden />
        </Link>
      ))}
    </nav>
  );
}
