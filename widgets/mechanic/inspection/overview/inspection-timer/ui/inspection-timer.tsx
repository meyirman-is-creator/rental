"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Clock3 } from "lucide-react";
import styles from "./inspection-timer.module.scss";

interface Props {
  /** ISO-время, когда механик принял машину на осмотр. */
  acceptedAt: string | null;
  /**
   * ISO-время, когда механик нажал «Начать осмотр» (статус IN_USE).
   * Если есть — таймер начинает отсчитывать от этого момента: фаза
   * «осмотр идёт». До этого — фаза «принят».
   */
  startedAt: string | null;
  /** Серверный лимит на осмотр (сек). */
  limitSeconds: number;
  /**
   * `true` — рендерим без собственного фона/padding/радиуса и чуть
   * меньшими размерами. Нужно, чтобы вписать таймер внутрь чужой
   * карточки (например, в `KeyRemoteCard`). По умолчанию — карточный
   * вид с `--surface-2`-фоном для overview-страницы.
   */
  compact?: boolean;
}

// Виджет «таймер активного осмотра»: считает, сколько времени прошло
// с момента приёма (или старта, если уже стартовали), и показывает
// процент использованного времени относительно лимита (`limit_seconds`).
//
// Тикает каждую секунду через `setInterval`. Источник правды — ISO-
// время с бэка из `/my-active`; локальные часы используются только
// для разности «сейчас − accepted_at».
export function InspectionTimer({
  acceptedAt,
  startedAt,
  limitSeconds,
  compact,
}: Props) {
  const t = useTranslations("mechanicInspectionOverview.timer");
  const [, setTick] = useState(0);

  useEffect(() => {
    if (!acceptedAt) return;
    const id = setInterval(() => setTick((x) => x + 1), 1000);
    return () => clearInterval(id);
  }, [acceptedAt]);

  if (!acceptedAt) return null;

  // Отсчёт идёт от accepted_at — это момент, когда машина попала
  // в зону ответственности механика. start_at (нажатие «Начать осмотр»)
  // показываем как опциональный лейбл «в процессе с …», но прогресс
  // считаем от приёма.
  const acceptedMs = new Date(acceptedAt).getTime();
  if (!Number.isFinite(acceptedMs)) return null;

  const elapsedSec = Math.max(
    0,
    Math.floor((Date.now() - acceptedMs) / 1000),
  );
  const pct =
    limitSeconds > 0
      ? Math.min(100, (elapsedSec / limitSeconds) * 100)
      : 0;

  const overLimit = elapsedSec > limitSeconds;
  const phaseKey: "accepted" | "running" = startedAt ? "running" : "accepted";

  const blockCls = compact
    ? `${styles.block} ${styles.blockCompact}`
    : styles.block;

  return (
    <section className={blockCls} aria-label={t("title")}>
      <div className={styles.head}>
        <div className={styles.iconWrap}>
          <Clock3 size={18} aria-hidden />
        </div>
        <div className={styles.headText}>
          <span className={styles.phaseLabel}>{t(`phase.${phaseKey}`)}</span>
          <span className={styles.elapsedText}>
            {formatDurationLong(elapsedSec, t)}
          </span>
        </div>
        <span
          className={`${styles.counter} ${overLimit ? styles.counterOver : ""}`}
        >
          {Math.round(pct)}%
        </span>
      </div>

      <div className={styles.track}>
        <div
          className={`${styles.fill} ${overLimit ? styles.fillOver : ""}`}
          style={{ width: `${pct}%` }}
        />
      </div>

      <div className={styles.meta}>
        <span>
          {t("limit")}: {formatDurationShort(limitSeconds)}
        </span>
        <span className={overLimit ? styles.metaOver : undefined}>
          {overLimit
            ? `${t("over")}: ${formatDurationShort(elapsedSec - limitSeconds)}`
            : `${t("remaining")}: ${formatDurationShort(Math.max(0, limitSeconds - elapsedSec))}`}
        </span>
      </div>
    </section>
  );
}

// ─── format helpers ────────────────────────────────────────────────

function formatDurationLong(
  seconds: number,
  t: (key: string, params?: Record<string, number>) => string,
): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return t("hms", { h, m, s });
  if (m > 0) return t("ms", { m, s });
  return t("s", { s });
}

function formatDurationShort(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (h > 0) return `${h}ч ${m}м`;
  return `${m}м`;
}
