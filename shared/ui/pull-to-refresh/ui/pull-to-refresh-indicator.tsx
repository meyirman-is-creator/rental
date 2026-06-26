"use client";

import { Loader2 } from "lucide-react";
import type { PullStateData } from "@/shared/hooks/usePullToRefresh";
import styles from "./pull-to-refresh-indicator.module.scss";

interface Props extends PullStateData {
  /** Размер круга. По умолчанию 40px. */
  size?: number;
}

export function PullToRefreshIndicator({
  state,
  pullDistance,
  progress,
  size = 40,
}: Props) {
  const visible = state !== "idle";
  const opacity = state === "refreshing" ? 1 : progress;
  // Спиннер «выползает» за пальцем — translateY ровно на величину тяги.
  const translateY = pullDistance;
  // Рисуем кольцо-прогресс пока pulling; при refreshing — крутится бесконечно.
  const radius = size / 2 - 3;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress);

  return (
    <div
      className={`${styles.indicator} ${visible ? styles.indicatorOn : ""}`}
      style={{
        opacity,
        transform: `translate(-50%, ${translateY - size - 12}px)`,
        width: size,
        height: size,
      }}
      aria-hidden
    >
      {state === "refreshing" ? (
        <Loader2
          className={styles.spinner}
          size={size - 12}
          strokeWidth={2.5}
        />
      ) : (
        <svg
          className={styles.ring}
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
        >
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="currentColor"
            strokeOpacity="0.18"
            strokeWidth="3"
            fill="none"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
        </svg>
      )}
    </div>
  );
}
