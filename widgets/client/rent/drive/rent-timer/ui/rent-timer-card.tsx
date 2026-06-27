"use client";

import { useEffect, useState } from "react";
import { Clock3 } from "lucide-react";
import { useTranslations } from "next-intl";
import type { RentalType } from "@/entities/client/rent/flow";
import styles from "./rent-timer-card.module.scss";

interface Props {
  startedAt: string | null;
  tariffType: RentalType;
  duration: number | null;
  pricePerMinute: number;
  canExtend?: boolean;
  onExtend?: () => void;
}

// Две формы отображения времени: компактная (минимум знаков) и расширенная
// (доп. единица для контекста). Переключается тапом по карточке.
type UnitsMode = "compact" | "expanded";

export function RentTimerCard({
  startedAt,
  tariffType,
  duration,
  pricePerMinute,
  canExtend,
  onExtend,
}: Props) {
  const t = useTranslations("clientRentDrive.rentTimer");
  const [, setTick] = useState(0);
  const [units, setUnits] = useState<UnitsMode>("compact");

  useEffect(() => {
    if (!startedAt) return;
    const id = setInterval(() => setTick((x) => x + 1), 1000);
    return () => clearInterval(id);
  }, [startedAt]);

  if (!startedAt) return null;

  const startedMs = new Date(startedAt).getTime();
  if (!Number.isFinite(startedMs)) return null;

  const elapsedSec = Math.max(0, Math.floor((Date.now() - startedMs) / 1000));
  const toggleUnits = () =>
    setUnits((u) => (u === "compact" ? "expanded" : "compact"));

  if (tariffType === "minutes") {
    return (
      <MinutesVariant
        elapsedSec={elapsedSec}
        pricePerMinute={pricePerMinute}
        units={units}
        onToggleUnits={toggleUnits}
        t={t}
      />
    );
  }

  if (tariffType === "hours") {
    return (
      <HoursVariant
        elapsedSec={elapsedSec}
        durationHours={duration ?? 0}
        pricePerMinute={pricePerMinute}
        canExtend={canExtend}
        onExtend={onExtend}
        units={units}
        onToggleUnits={toggleUnits}
        t={t}
      />
    );
  }

  return (
    <DaysVariant
      elapsedSec={elapsedSec}
      durationDays={duration ?? 0}
      pricePerMinute={pricePerMinute}
      canExtend={canExtend}
      onExtend={onExtend}
      units={units}
      onToggleUnits={toggleUnits}
      t={t}
    />
  );
}

interface CommonChildProps {
  units: UnitsMode;
  onToggleUnits: () => void;
  t: (key: string, params?: Record<string, string | number>) => string;
}

function MinutesVariant({
  elapsedSec,
  pricePerMinute,
  units,
  onToggleUnits,
  t,
}: CommonChildProps & {
  elapsedSec: number;
  pricePerMinute: number;
}) {
  const amount = minutesAccrued(elapsedSec) * pricePerMinute;

  return (
    <button
      type="button"
      className={`${styles.card} ${styles.cardClickable}`}
      onClick={onToggleUnits}
      aria-label={t("toggleUnits")}
    >
      <header className={styles.head}>
        <span className={styles.iconWrap} aria-hidden>
          <Clock3 size={18} />
        </span>
        <div className={styles.headText}>
          <span className={styles.eyebrow}>{t("eyebrow")}</span>
          <span className={styles.headTitle}>
            {t("perMinuteRate", { rate: String(pricePerMinute) })}
          </span>
        </div>
        <span className={styles.counter}>
          {units === "compact"
            ? formatMmSs(elapsedSec)
            : formatHmsLong(elapsedSec)}
          <span className={styles.counterSep} aria-hidden>
            {" / "}
          </span>
          <span className={styles.counterAmount}>{formatTenge(amount)}</span>
        </span>
      </header>
    </button>
  );
}

function HoursVariant({
  elapsedSec,
  durationHours,
  pricePerMinute,
  canExtend,
  onExtend,
  units,
  onToggleUnits,
  t,
}: CommonChildProps & {
  elapsedSec: number;
  durationHours: number;
  pricePerMinute: number;
  canExtend?: boolean;
  onExtend?: () => void;
}) {
  const limitSec = durationHours * 3600;
  const remainingSec = Math.max(0, limitSec - elapsedSec);
  const overSec = Math.max(0, elapsedSec - limitSec);
  const overLimit = overSec > 0;
  const pct = limitSec > 0 ? Math.min(100, (elapsedSec / limitSec) * 100) : 0;
  const approachingLimit = !overLimit && pct >= 90;

  const counter = overLimit
    ? `+${units === "compact" ? formatHmShort(overSec) : formatHmsLong(overSec)}`
    : units === "compact"
      ? formatHmShort(remainingSec)
      : formatHmsLong(remainingSec);

  const overAmount = overLimit
    ? minutesAccrued(overSec) * pricePerMinute
    : null;

  return (
    <button
      type="button"
      className={`${styles.card} ${styles.cardClickable}`}
      onClick={onToggleUnits}
      aria-label={t("toggleUnits")}
    >
      <header className={styles.head}>
        <span className={styles.iconWrap} aria-hidden>
          <Clock3 size={18} />
        </span>
        <div className={styles.headText}>
          <span className={styles.eyebrow}>
            {overLimit ? t("eyebrowOver") : t("eyebrow")}
          </span>
          <span className={styles.headTitle}>
            {t("limit")}: {formatHmShort(limitSec)}
          </span>
        </div>
        <span
          className={`${styles.counter} ${overLimit ? styles.counterOver : approachingLimit ? styles.counterWarn : ""}`}
        >
          {counter}
          {overAmount != null ? (
            <>
              <span className={styles.counterSep} aria-hidden>
                {" / "}
              </span>
              <span className={styles.counterAmount}>
                +{formatTenge(overAmount)}
              </span>
            </>
          ) : null}
        </span>
      </header>

      <div className={styles.track}>
        <div
          className={`${styles.fill} ${overLimit ? styles.fillOver : approachingLimit ? styles.fillWarn : ""}`}
          style={{ width: `${Math.min(100, pct)}%` }}
        />
      </div>

      {canExtend && onExtend ? (
        <button
          type="button"
          className={styles.extendBtn}
          onClick={(e) => {
            e.stopPropagation();
            onExtend();
          }}
        >
          {t("extend")}
        </button>
      ) : null}
    </button>
  );
}

function DaysVariant({
  elapsedSec,
  durationDays,
  pricePerMinute,
  canExtend,
  onExtend,
  units,
  onToggleUnits,
  t,
}: CommonChildProps & {
  elapsedSec: number;
  durationDays: number;
  pricePerMinute: number;
  canExtend?: boolean;
  onExtend?: () => void;
}) {
  const limitSec = durationDays * 86400;
  const remainingSec = Math.max(0, limitSec - elapsedSec);
  const overSec = Math.max(0, elapsedSec - limitSec);
  const overLimit = overSec > 0;
  const pct = limitSec > 0 ? Math.min(100, (elapsedSec / limitSec) * 100) : 0;
  const approachingLimit = !overLimit && pct >= 90;

  const big = overLimit
    ? `+${units === "compact" ? formatDhShort(overSec) : formatDhmShort(overSec)}`
    : units === "compact"
      ? formatDhShort(remainingSec)
      : formatDhmShort(remainingSec);

  const overAmount = overLimit
    ? minutesAccrued(overSec) * pricePerMinute
    : null;

  return (
    <button
      type="button"
      className={`${styles.card} ${styles.cardClickable}`}
      onClick={onToggleUnits}
      aria-label={t("toggleUnits")}
    >
      <header className={styles.head}>
        <span className={styles.iconWrap} aria-hidden>
          <Clock3 size={18} />
        </span>
        <div className={styles.headText}>
          <span className={styles.eyebrow}>
            {overLimit ? t("eyebrowOver") : t("eyebrow")}
          </span>
          <span className={styles.headTitle}>
            {t("daysTariff", { count: durationDays })}
          </span>
        </div>
      </header>

      <div className={styles.dayBlock}>
        <span
          className={`${styles.dayValue} ${overLimit ? styles.dayValueOver : approachingLimit ? styles.dayValueWarn : ""}`}
        >
          {big}
          {overAmount != null ? (
            <>
              <span className={styles.daySep} aria-hidden>
                {" / "}
              </span>
              <span className={styles.dayAmount}>
                +{formatTenge(overAmount)}
              </span>
            </>
          ) : null}
        </span>
        <span className={styles.dayLabel}>
          {overLimit ? t("overdue") : t("remaining")}
        </span>
      </div>

      <div className={styles.track}>
        <div
          className={`${styles.fill} ${overLimit ? styles.fillOver : approachingLimit ? styles.fillWarn : ""}`}
          style={{ width: `${Math.min(100, pct)}%` }}
        />
      </div>

      {canExtend && onExtend ? (
        <button
          type="button"
          className={styles.extendBtn}
          onClick={(e) => {
            e.stopPropagation();
            onExtend();
          }}
        >
          {t("extend")}
        </button>
      ) : null}
    </button>
  );
}

function minutesAccrued(totalSeconds: number): number {
  return Math.ceil(Math.max(0, totalSeconds) / 60);
}

function formatTenge(value: number): string {
  const safe = Math.max(0, Math.round(value));
  return `${safe}₸`;
}

function formatMmSs(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function formatHmsLong(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  if (h > 0) return `${h}ч ${m}м ${s}с`;
  if (m > 0) return `${m}м ${s}с`;
  return `${s}с`;
}

function formatHmShort(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  if (h > 0) return `${h}ч ${m}м`;
  return `${m}м`;
}

function formatDhShort(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const d = Math.floor(safe / 86400);
  const h = Math.floor((safe % 86400) / 3600);
  return `${d}д ${h}ч`;
}

function formatDhmShort(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const d = Math.floor(safe / 86400);
  const h = Math.floor((safe % 86400) / 3600);
  const m = Math.floor((safe % 3600) / 60);
  return `${d}д ${h}ч ${m}м`;
}
