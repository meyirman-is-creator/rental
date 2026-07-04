"use client";

import { useEffect, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import styles from "./progress-header.module.scss";

export interface ProgressHeaderStep {
  key: string;
  label: string;
}

export interface ProgressHeaderProps {
  steps: ProgressHeaderStep[];
  currentIndex: number;
  /** Компактная посадка (drive-контейнер). По умолчанию — размеры flow. */
  compact?: boolean;
}

export function ProgressHeader({
  steps,
  currentIndex,
  compact,
}: ProgressHeaderProps) {
  const [collapsed, setCollapsed] = useState(true);

  useEffect(() => {
    setCollapsed(true);
  }, [currentIndex]);

  if (!steps.length) return null;

  const current = steps[Math.max(0, Math.min(currentIndex, steps.length - 1))];
  const human = Math.min(currentIndex + 1, steps.length);
  const pct = Math.min(100, Math.max(0, (human / steps.length) * 100));

  return (
    <div className={`${styles.wrap} ${compact ? styles.compact : ""}`}>
      <button
        type="button"
        className={styles.head}
        onClick={() => setCollapsed((v) => !v)}
        aria-expanded={!collapsed}
      >
        <span className={styles.headLabel}>{current.label}</span>
        <span className={styles.headCounter}>
          {human} / {steps.length}
        </span>
        <span
          className={`${styles.chevron} ${collapsed ? "" : styles.chevronOpen}`}
          aria-hidden
        >
          <ChevronDown size={18} strokeWidth={2.5} />
        </span>
      </button>

      {collapsed ? (
        <div className={styles.track} aria-hidden>
          <div className={styles.fill} style={{ width: `${pct}%` }} />
        </div>
      ) : (
        <ol className={styles.list}>
          {steps.map((s, i) => {
            const status =
              i < currentIndex
                ? "done"
                : i === currentIndex
                  ? "current"
                  : "upcoming";
            return (
              <li
                key={s.key}
                className={`${styles.row} ${styles[`row_${status}`]}`}
                aria-current={status === "current" ? "step" : undefined}
              >
                <span className={styles.dot} aria-hidden>
                  {status === "done" ? (
                    <Check size={12} strokeWidth={3} />
                  ) : status === "current" ? (
                    <span className={styles.dotCore} />
                  ) : null}
                </span>
                <span className={styles.label}>{s.label}</span>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
