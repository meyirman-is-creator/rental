"use client";

import styles from "./client-chat-thread-skeleton.module.scss";

interface Props {
  /** Сколько псевдо-сообщений отрисовать. По умолчанию — 6. */
  rows?: number;
}

// Чередование сторон + ширины повторяет ритм реального треда, чтобы переход
// от скелета к настоящим сообщениям не «прыгал» по разметке.
const PATTERN: Array<{ own: boolean; lines: 1 | 2 | 3; width: number }> = [
  { own: false, lines: 2, width: 64 },
  { own: true, lines: 1, width: 40 },
  { own: false, lines: 3, width: 72 },
  { own: false, lines: 1, width: 48 },
  { own: true, lines: 2, width: 56 },
  { own: false, lines: 2, width: 60 },
];

export function ClientChatThreadSkeleton({ rows = PATTERN.length }: Props) {
  const items = Array.from({ length: rows }, (_, i) => PATTERN[i % PATTERN.length]);
  return (
    <div className={styles.thread} aria-hidden>
      {items.map((it, i) => (
        <div
          key={i}
          className={`${styles.row} ${it.own ? styles.rowOwn : styles.rowAi}`}
        >
          <div
            className={`${styles.bubble} ${it.own ? styles.bubbleOwn : styles.bubbleAi}`}
            style={{ width: `${it.width}%` }}
          >
            {!it.own ? <span className={styles.sender} /> : null}
            {Array.from({ length: it.lines }).map((_, j) => (
              <span
                key={j}
                className={styles.line}
                style={{
                  width:
                    j === it.lines - 1 && it.lines > 1
                      ? `${55 + ((i + j) % 3) * 10}%`
                      : "100%",
                }}
              />
            ))}
            <span className={styles.meta} />
          </div>
        </div>
      ))}
    </div>
  );
}
