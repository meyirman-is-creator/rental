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

  useEffect(() => {
    if (!startedAt) return;
    const id = setInterval(() => setTick((x) => x + 1), 1000);
    return () => clearInterval(id);
  }, [startedAt]);

  if (!startedAt) return null;

  const startedMs = new Date(startedAt).getTime();
  if (!Number.isFinite(startedMs)) return null;

  const elapsedSec = Math.max(0, Math.floor((Date.now() - startedMs) / 1000));

  if (tariffType === "minutes") {
    return (
      <MinutesVariant
        elapsedSec={elapsedSec}
        pricePerMinute={pricePerMinute}
        t={t}
      />
    );
  }

  if (tariffType === "hours") {
    return (
      <HoursVariant
        elapsedSec={elapsedSec}
        durationHours={duration ?? 0}
        canExtend={canExtend}
        onExtend={onExtend}
        t={t}
      />
    );
  }

  return (
    <DaysVariant
      elapsedSec={elapsedSec}
      durationDays={duration ?? 0}
      canExtend={canExtend}
      onExtend={onExtend}
      t={t}
    />
  );
}

function MinutesVariant({
  elapsedSec,
  pricePerMinute,
  t,
}: {
  elapsedSec: number;
  pricePerMinute: number;
  t: (key: string, params?: Record<string, string | number>) => string;
}) {
  return (
    <section className={styles.card} aria-label={t("eyebrow")}>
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
        <span className={styles.counter}>{formatMmSs(elapsedSec)}</span>
      </header>
    </section>
  );
}

function HoursVariant({
  elapsedSec,
  durationHours,
  canExtend,
  onExtend,
  t,
}: {
  elapsedSec: number;
  durationHours: number;
  canExtend?: boolean;
  onExtend?: () => void;
  t: (key: string, params?: Record<string, string | number>) => string;
}) {
  const limitSec = durationHours * 3600;
  const remainingSec = Math.max(0, limitSec - elapsedSec);
  const overLimit = elapsedSec > limitSec;
  const pct = limitSec > 0 ? Math.min(100, (elapsedSec / limitSec) * 100) : 0;
  const approachingLimit = !overLimit && pct >= 90;

  return (
    <section className={styles.card} aria-label={t("eyebrow")}>
      <header className={styles.head}>
        <span className={styles.iconWrap} aria-hidden>
          <Clock3 size={18} />
        </span>
        <div className={styles.headText}>
          <span className={styles.eyebrow}>{t("eyebrow")}</span>
          <span className={styles.headTitle}>
            {t("running")} · {formatHms(elapsedSec)}
          </span>
        </div>
        <span
          className={`${styles.counter} ${overLimit ? styles.counterOver : approachingLimit ? styles.counterWarn : ""}`}
        >
          {Math.round(pct)}%
        </span>
      </header>

      <div className={styles.track}>
        <div
          className={`${styles.fill} ${overLimit ? styles.fillOver : approachingLimit ? styles.fillWarn : ""}`}
          style={{ width: `${Math.min(100, pct)}%` }}
        />
      </div>

      <div className={styles.meta}>
        <span>
          {t("limit")}: {formatHmShort(limitSec)}
        </span>
        <span className={overLimit ? styles.metaOver : undefined}>
          {overLimit
            ? `${t("over")}: ${formatHmShort(elapsedSec - limitSec)}`
            : `${t("remaining")}: ${formatHmShort(remainingSec)}`}
        </span>
      </div>

      {canExtend && onExtend ? (
        <button type="button" className={styles.extendBtn} onClick={onExtend}>
          {t("extend")}
        </button>
      ) : null}
    </section>
  );
}

function DaysVariant({
  elapsedSec,
  durationDays,
  canExtend,
  onExtend,
  t,
}: {
  elapsedSec: number;
  durationDays: number;
  canExtend?: boolean;
  onExtend?: () => void;
  t: (key: string, params?: Record<string, string | number>) => string;
}) {
  const limitSec = durationDays * 86400;
  const remainingSec = Math.max(0, limitSec - elapsedSec);
  const overLimit = elapsedSec > limitSec;
  const pct = limitSec > 0 ? Math.min(100, (elapsedSec / limitSec) * 100) : 0;

  const remDays = Math.floor(remainingSec / 86400);
  const remHours = Math.floor((remainingSec % 86400) / 3600);
  const remMinutes = Math.floor((remainingSec % 3600) / 60);

  const overSec = Math.max(0, elapsedSec - limitSec);
  const overDays = Math.floor(overSec / 86400);
  const overHours = Math.floor((overSec % 86400) / 3600);

  return (
    <section className={styles.card} aria-label={t("eyebrow")}>
      <header className={styles.head}>
        <span className={styles.iconWrap} aria-hidden>
          <Clock3 size={18} />
        </span>
        <div className={styles.headText}>
          <span className={styles.eyebrow}>{t("eyebrow")}</span>
          <span className={styles.headTitle}>
            {t("daysTariff", { count: durationDays })}
          </span>
        </div>
      </header>

      <div className={styles.dayBlock}>
        <span
          className={`${styles.dayValue} ${overLimit ? styles.dayValueOver : ""}`}
        >
          {overLimit
            ? `+${overDays}д ${overHours}ч`
            : `${remDays}д ${remHours}ч ${remMinutes}м`}
        </span>
        <span className={styles.dayLabel}>
          {overLimit ? t("overdue") : t("remaining")}
        </span>
      </div>

      <div className={styles.track}>
        <div
          className={`${styles.fill} ${overLimit ? styles.fillOver : ""}`}
          style={{ width: `${Math.min(100, pct)}%` }}
        />
      </div>

      {canExtend && onExtend ? (
        <button type="button" className={styles.extendBtn} onClick={onExtend}>
          {t("extend")}
        </button>
      ) : null}
    </section>
  );
}

function formatMmSs(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function formatHms(totalSeconds: number): string {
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
