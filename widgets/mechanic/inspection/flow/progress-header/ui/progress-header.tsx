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

// Свёрнутый/развёрнутый прогресс. По умолчанию ВСЕГДА свёрнут
// (тонкая прогресс-полоска + лейбл-счётчик), чтобы не загромождать
// футер и одинаково смотрелся и в /flow, и в overview-странице
// (`/mechanic/inspection/{id}` — ActionFooter использует тот же
// ProgressHeader). Пользователь сам раскрывает чек-лист тапом по
// шапке; при переходе на следующий шаг (смена currentIndex)
// состояние снова закрывается.
export function ProgressHeader({ steps, currentIndex }: ProgressHeaderProps) {
  const [collapsed, setCollapsed] = useState(true);

  useEffect(() => {
    setCollapsed(true);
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
