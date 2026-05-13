"use client";

import React from "react";
import { useTheme } from "@/shared/lib/theme";
import styles from "./theme-toggle.module.scss";

export function ThemeToggle({
  ariaLabel = "Сменить тему",
  className,
}: {
  ariaLabel?: string;
  className?: string;
}) {
  const { resolved, toggle } = useTheme();
  return (
    <button
      type="button"
      className={
        className ? `${styles.toggle} ${className}` : styles.toggle
      }
      onClick={toggle}
      aria-label={ariaLabel}
      data-resolved={resolved}
    >
      <span className={`${styles.icon} ${styles.sun}`} aria-hidden>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
        </svg>
      </span>
      <span className={`${styles.icon} ${styles.moon}`} aria-hidden>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
        </svg>
      </span>
    </button>
  );
}
