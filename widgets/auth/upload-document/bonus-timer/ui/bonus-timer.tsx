"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useAppSelector } from "@/shared/lib/hooks";
import { selectServerTimeOffsetMs } from "@/entities/auth/model/selectors";
import styles from "./bonus-timer.module.scss";

const BONUS_DURATION_MS = 6 * 60 * 60 * 1000;
const CIRCLE_R = 72;
const CIRCLE_C = 2 * Math.PI * CIRCLE_R;
const CIRCLE_SIZE = 160;

function formatTimeLeft(ms: number): string {
  if (ms <= 0) return "00:00:00";
  const totalSeconds = Math.floor(ms / 1000);
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return [h, m, s].map((n) => String(n).padStart(2, "0")).join(":");
}

interface BonusTimerProps {
  createdAt: string | null | undefined;
  bonusText: string;
}

export function BonusTimer({ createdAt, bonusText }: BonusTimerProps) {
  const serverTimeOffsetMs = useAppSelector(selectServerTimeOffsetMs);

  const serverNow = useCallback(
    () => Date.now() - serverTimeOffsetMs,
    [serverTimeOffsetMs]
  );

  const endTimeMs = useMemo(() => {
    if (!createdAt) return null;
    return new Date(createdAt).getTime() + BONUS_DURATION_MS;
  }, [createdAt]);

  const [remainingMs, setRemainingMs] = useState(() => {
    if (!endTimeMs) return 0;
    return Math.max(0, endTimeMs - serverNow());
  });

  useEffect(() => {
    if (!endTimeMs) return;
    const tick = () => {
      setRemainingMs(Math.max(0, endTimeMs - serverNow()));
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [endTimeMs, serverNow]);

  const showBonus = endTimeMs !== null && remainingMs > 0;

  if (!showBonus) return null;

  const timeLeft = formatTimeLeft(remainingMs);
  const progress = endTimeMs ? Math.min(1, remainingMs / BONUS_DURATION_MS) : 0;
  const circleOffset = CIRCLE_C * (1 - progress);

  return (
    <div className={styles.bonusBlock}>
      <p className={styles.bonusText}>{bonusText}</p>
      <div
        className={styles.bonusTimerWrap}
        style={{ width: CIRCLE_SIZE, height: CIRCLE_SIZE }}
      >
        <svg
          className={styles.bonusCircleSvg}
          viewBox={`0 0 ${CIRCLE_SIZE} ${CIRCLE_SIZE}`}
          aria-hidden
        >
          <circle
            className={styles.bonusCircleTrack}
            cx={CIRCLE_SIZE / 2}
            cy={CIRCLE_SIZE / 2}
            r={CIRCLE_R}
            fill="none"
          />
          <circle
            className={styles.bonusCircleProgress}
            cx={CIRCLE_SIZE / 2}
            cy={CIRCLE_SIZE / 2}
            r={CIRCLE_R}
            fill="none"
            strokeDasharray={CIRCLE_C}
            strokeDashoffset={circleOffset}
            transform={`rotate(-90 ${CIRCLE_SIZE / 2} ${CIRCLE_SIZE / 2})`}
          />
        </svg>
        <span className={styles.bonusTimer} aria-live="polite">
          {timeLeft}
        </span>
      </div>
    </div>
  );
}
