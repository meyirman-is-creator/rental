"use client";

import React, { useEffect, useState } from "react";
import styles from "./logo-widget.module.scss";

// Логотип + дата/время. Обычный draggable виджет; тап по нему циклит
// фон-плашку: none → solid (плотный чёрный) → translucent (полупрозрачный)
// → none. Значение хранится в placement.variant, так что состояние живёт
// одновременно для preview и офскрин-рендера.

export type LogoBackground = "none" | "solid" | "translucent";
export const LOGO_BG_CYCLE: readonly LogoBackground[] = [
  "none",
  "solid",
  "translucent",
];

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function formatClock(d: Date): { time: string; date: string } {
  return {
    time: `${pad2(d.getHours())}:${pad2(d.getMinutes())}`,
    date: `${pad2(d.getDate())}.${pad2(d.getMonth() + 1)}.${d.getFullYear()}`,
  };
}

function useLiveClock() {
  const [value, setValue] = useState(() => formatClock(new Date()));
  useEffect(() => {
    const id = window.setInterval(() => {
      setValue(formatClock(new Date()));
    }, 15_000);
    return () => window.clearInterval(id);
  }, []);
  return value;
}

interface Props {
  bg?: LogoBackground;
}

export function LogoWidget({ bg = "none" }: Props) {
  const { time, date } = useLiveClock();

  return (
    <div
      className={styles.wrap}
      data-bg={bg}
      aria-label={`AZV Motors ${date} ${time}`}
    >
      {/* Статичный ассет из /public — next/image не подходит из-за
          html-to-image (crossOrigin + оптимизация ломают снимок). */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/logo-nbg.png"
        alt=""
        aria-hidden
        draggable={false}
        className={styles.logo}
      />
      <div className={styles.textCol}>
        <span className={styles.mark}>AZV Motors</span>
        <span className={styles.stamp}>
          <span className={styles.time}>{time}</span>
          <span className={styles.dot} aria-hidden>
            ·
          </span>
          <span className={styles.date}>{date}</span>
        </span>
      </div>
    </div>
  );
}
