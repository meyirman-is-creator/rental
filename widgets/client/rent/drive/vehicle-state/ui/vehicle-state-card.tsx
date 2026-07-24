"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Minus, RotateCcw, X } from "lucide-react";
import { useTranslations } from "next-intl";
import type { RentTelemetry } from "@/entities/client/rent/drive";
import { computeChecks, summarize, type VehicleCheck } from "../lib/checks";
import styles from "./vehicle-state-card.module.scss";

// Скорость авто-скролла в пикселях на кадр (~60fps → ~30px/с).
const AUTOSCROLL_PX_PER_FRAME = 0.5;
// Сколько ждать после последнего касания/wheel'а, чтобы вернуть авто-скролл.
const AUTOSCROLL_RESUME_MS = 2000;
// Client-side cooldown после нажатия кнопки «Обновить».
const REFRESH_COOLDOWN_MS = 5_000;

export interface VehicleStateCardProps {
  data: RentTelemetry | null;
  /** Идёт ли в данный момент manual-refresh запрос (для disable кнопки + spin). */
  pending: boolean;
  /** Хендлер кнопки «Обновить». */
  onRefresh: () => void;
  /**
   * Компактный режим: показываем только шапку (title + status-pill +
   * refresh + chevron). Лента чек-листа скрыта, но раскрывается тапом
   * по шапке. Используется на Drive до старта возврата — клиенту
   * важен агрегированный статус, а полная лента с 7 плашками
   * загромождает основной пульт.
   */
  compact?: boolean;
}

// Карточка realtime-состояния машины для клиента (Drive: во время
// возврата; Flow: на after-фазе interior/exterior). Шапка (заголовок +
// status-pill + «Обновить») + лента из 7 проверок. Полностью дублирует
// механический VehicleStateCard, типы и i18n под клиентский namespace.
export function VehicleStateCard({
  data,
  pending,
  onRefresh,
  compact = false,
}: VehicleStateCardProps) {
  const t = useTranslations("clientRentDrive.vehicleState");
  // Локальный expanded для compact-режима: тап по шапке раскрывает ленту
  // прямо на месте, без роутинга. В полном режиме флаг игнорируется.
  const [expanded, setExpanded] = useState(false);
  const showMarquee = !compact || expanded;

  const checks = computeChecks(data, (key) => t(key));
  const summary = summarize(data, pending);

  // 5-сек cooldown после клика (см. mechanic-copy для деталей).
  const [cooldownUntil, setCooldownUntil] = useState(0);
  const [nowTs, setNowTs] = useState(() => Date.now());
  useEffect(() => {
    if (cooldownUntil <= nowTs) return;
    const id = window.setInterval(() => setNowTs(Date.now()), 250);
    return () => window.clearInterval(id);
  }, [cooldownUntil, nowTs]);
  const cooldownLeftMs = Math.max(0, cooldownUntil - nowTs);
  const cooldownActive = cooldownLeftMs > 0;
  const refreshDisabled = pending || cooldownActive;
  const handleRefreshClick = useCallback(() => {
    if (refreshDisabled) return;
    onRefresh();
    setCooldownUntil(Date.now() + REFRESH_COOLDOWN_MS);
  }, [refreshDisabled, onRefresh]);

  const pillCls = `${styles.pill} ${
    summary.kind === "ok"
      ? styles.pillOk
      : summary.kind === "warn"
        ? styles.pillWarn
        : summary.kind === "loading"
          ? styles.pillLoading
          : styles.pillUnavailable
  }`;

  const pillText =
    summary.kind === "ok"
      ? t("status.ok")
      : summary.kind === "warn"
        ? t("status.warn", { count: summary.badCount })
        : summary.kind === "loading"
          ? t("status.loading")
          : t("status.unavailable");

  const marqueeRef = useRef<HTMLDivElement | null>(null);
  const pausedRef = useRef(false);
  const resumeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Авто-скролл по rAF. Лента дублируется в JSX — когда scrollLeft
  // проезжает половину ширины, мгновенно сбрасываемся на 0: дубль
  // второй половины совпадает с началом, стык не виден.
  useEffect(() => {
    let rafId = 0;
    const tick = () => {
      const el = marqueeRef.current;
      if (el && !pausedRef.current) {
        const half = el.scrollWidth / 2;
        if (half > 0) {
          const next = el.scrollLeft + AUTOSCROLL_PX_PER_FRAME;
          el.scrollLeft = next >= half ? next - half : next;
        }
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    };
  }, []);

  // Пауза при пользовательском взаимодействии (touch / wheel / pointer-
  // drag / hover). Через AUTOSCROLL_RESUME_MS возобновляется.
  const pauseAutoscroll = useCallback(() => {
    pausedRef.current = true;
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    resumeTimerRef.current = setTimeout(() => {
      pausedRef.current = false;
    }, AUTOSCROLL_RESUME_MS);
  }, []);

  const headContent = (
    <>
      <div className={styles.headLeft}>
        <h3 className={styles.title}>{t("title")}</h3>
        <span className={pillCls}>{pillText}</span>
      </div>
      <div className={styles.headRight}>
        <button
          type="button"
          className={styles.refreshBtn}
          onClick={(e) => {
            e.stopPropagation();
            handleRefreshClick();
          }}
          disabled={refreshDisabled}
          aria-busy={pending || undefined}
          aria-label={t("refresh")}
          title={
            cooldownActive
              ? `${t("refresh")} (${Math.ceil(cooldownLeftMs / 1000)}s)`
              : t("refresh")
          }
        >
          <RotateCcw
            size={16}
            strokeWidth={2.4}
            aria-hidden
            className={pending ? styles.spin : undefined}
          />
        </button>
        {compact ? (
          <ChevronDown
            size={16}
            strokeWidth={2.4}
            aria-hidden
            className={`${styles.chevron} ${expanded ? styles.chevronOpen : ""}`}
          />
        ) : null}
      </div>
    </>
  );

  return (
    <section className={styles.card} aria-label={t("title")}>
      {compact ? (
        <button
          type="button"
          className={`${styles.head} ${styles.headBtn}`}
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
        >
          {headContent}
        </button>
      ) : (
        <header className={styles.head}>{headContent}</header>
      )}

      {showMarquee ? (
        <div
          className={styles.marquee}
          ref={marqueeRef}
          aria-label={t("title")}
          onTouchStart={pauseAutoscroll}
          onPointerDown={pauseAutoscroll}
          onWheel={pauseAutoscroll}
          onMouseEnter={pauseAutoscroll}
        >
          <ul className={styles.track}>
            {checks.map((c) => (
              <CheckRow key={`a-${c.key}`} check={c} translate={(k) => t(k)} />
            ))}
            {checks.map((c) => (
              <CheckRow
                key={`b-${c.key}`}
                check={c}
                translate={(k) => t(k)}
                ariaHidden
              />
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}

function CheckRow({
  check,
  translate,
  ariaHidden,
}: {
  check: VehicleCheck;
  translate: (key: string) => string;
  ariaHidden?: boolean;
}) {
  const Icon =
    check.status === "ok" ? Check : check.status === "bad" ? X : Minus;
  const iconCls =
    check.status === "ok"
      ? styles.iconOk
      : check.status === "bad"
        ? styles.iconBad
        : styles.iconUnknown;

  // Дефолтный sub-текст, чтобы пустая правая половина плашки не смотрелась
  // как забытая строка перевода: ok → «в порядке», unknown → «нет данных».
  // BAD рендерит конкретное описание проблемы (что открыто/поднято/включено).
  const detail =
    check.status === "bad" && check.detailKey
      ? check.values
        ? translate(check.detailKey).replace("{values}", check.values)
        : translate(check.detailKey)
      : check.status === "ok"
        ? translate("details.ok")
        : translate("details.unknown");

  return (
    <li className={styles.row} aria-hidden={ariaHidden || undefined}>
      <span className={`${styles.icon} ${iconCls}`} aria-hidden>
        <Icon size={12} strokeWidth={3} />
      </span>
      <span className={styles.rowText}>
        <span className={styles.label}>{translate(`rows.${check.key}`)}</span>
        {detail ? <span className={styles.detail}>{detail}</span> : null}
      </span>
    </li>
  );
}
