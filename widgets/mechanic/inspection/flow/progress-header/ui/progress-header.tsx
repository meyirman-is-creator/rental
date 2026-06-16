"use client";

import { useEffect, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import styles from "./progress-header.module.scss";

export interface ProgressHeaderStep {
  /** Уникальный ключ шага — NextStep. Используется как React key. */
  key: string;
  /** Локализованная подпись шага: «Подписать договор» и т.п. */
  label: string;
}

export interface ProgressHeaderProps {
  /** Все шаги текущей фазы (before / after) в порядке исполнения. */
  steps: ProgressHeaderStep[];
  /** 0-based индекс текущего шага в `steps`. */
  currentIndex: number;
}

// Свёрнутый/развёрнутый прогресс. Дефолт зависит от позиции в фазе:
// на первом шаге (currentIndex === 0 — «Подписать договор» в before,
// «Сделать селфи» в after) развёрнут, чтобы пользователь сразу видел
// маршрут целиком. На последующих шагах — свёрнут, чтобы не загромождать
// футер. Пользователь может развернуть/свернуть вручную; при переходе
// на следующий шаг (смена currentIndex) состояние сбрасывается к
// дефолту нового шага.
export function ProgressHeader({ steps, currentIndex }: ProgressHeaderProps) {
  const defaultCollapsed = currentIndex !== 0;
  const [collapsed, setCollapsed] = useState(defaultCollapsed);

  useEffect(() => {
    setCollapsed(currentIndex !== 0);
  }, [currentIndex]);

  if (!steps.length) return null;

  const current = steps[Math.max(0, Math.min(currentIndex, steps.length - 1))];
  const human = Math.min(currentIndex + 1, steps.length);
  const pct = Math.min(100, Math.max(0, (human / steps.length) * 100));

  return (
    <div className={styles.wrap}>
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
        // Компактный вид — тонкий прогресс-бар (4px) под шапкой.
        <div className={styles.track} aria-hidden>
          <div className={styles.fill} style={{ width: `${pct}%` }} />
        </div>
      ) : (
        // Развёрнутый вид — вертикальный чек-лист всей фазы.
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
