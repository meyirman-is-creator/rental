"use client";

import React, { type ReactNode } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import styles from "./mechanic-doc-row.module.scss";

interface BaseProps {
  icon: ReactNode;
  iconBg: string;
  iconFg: string;
  title: string;
  subtitle: string;
  badge?: string;
}

export type MechanicTermsDocRowProps = BaseProps &
  (
    | { href: string; onClick?: never }
    | { href?: never; onClick: () => void }
  );

export function MechanicTermsDocRow({
  icon,
  iconBg,
  iconFg,
  title,
  subtitle,
  badge,
  href,
  onClick,
}: MechanicTermsDocRowProps) {
  const inner = (
    <>
      <span
        className={styles.icon}
        style={{ background: iconBg, color: iconFg }}
        aria-hidden
      >
        {icon}
      </span>
      <span className={styles.main}>
        <span className={styles.titleRow}>
          <span className={styles.titleText}>{title}</span>
          {badge ? <span className={styles.badge}>{badge}</span> : null}
        </span>
        <span className={styles.subtitle}>{subtitle}</span>
      </span>
      <ChevronRight
        size={18}
        strokeWidth={1.8}
        className={styles.chev}
        aria-hidden
      />
    </>
  );

  if (href) {
    return (
      <Link href={href} className={styles.link} aria-label={title}>
        {inner}
      </Link>
    );
  }

  return (
    <button
      type="button"
      className={styles.btn}
      onClick={onClick}
      aria-label={title}
    >
      {inner}
    </button>
  );
}
