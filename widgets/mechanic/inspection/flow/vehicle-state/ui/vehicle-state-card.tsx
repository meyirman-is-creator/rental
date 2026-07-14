"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Check, Minus, RotateCcw, X } from "lucide-react";
import { useTranslations } from "next-intl";
import type { InspectionTelemetry } from "@/entities/mechanic/inspection/flow";
import { computeChecks, summarize, type VehicleCheck } from "../lib/checks";
import styles from "./vehicle-state-card.module.scss";

// Client-side cooldown после нажатия кнопки «Обновить». Не даёт спамить
// force-refresh, даже если хук не задизаблил кнопку. Backend'ный rate-limit
// 8 сек — с запасом (5 < 8).
const REFRESH_COOLDOWN_MS = 5_000;

// Скорость авто-скролла в пикселях на кадр (~60fps → ~30px/с). Тех самых,
// что хватает прочитать каждую плашку, но не «убегает».
const AUTOSCROLL_PX_PER_FRAME = 0.5;
// Сколько ждать после последнего касания/wheel'а, чтобы вернуть авто-скролл.
const AUTOSCROLL_RESUME_MS = 2000;

export interface VehicleStateCardProps {
  data: InspectionTelemetry | null;
  /** Идёт ли в данный момент manual-refresh запрос (для disable кнопки + spin). */
  pending: boolean;
  /** Хендлер кнопки «Обновить». */
  onRefresh: () => void;
}

// Карточка realtime-состояния машины на complete-step:
// шапка (заголовок + статус-pill + кнопка «Обновить») + список из 7
// проверок. Хук-источник делает polling сам, виджет — чистая
// презентация по последним `data`.
export function VehicleStateCard({
  data,
  pending,
  onRefresh,
}: VehicleStateCardProps) {
  const t = useTranslations("mechanicInspectionFlow.vehicleState");

  const checks = computeChecks(data, (key) => t(key));
  const summary = summarize(data, pending);

  // 5-сек cooldown после клика: кнопка блокируется даже после того как
  // pending снялся, чтобы юзер не долбил force-refresh каждую секунду.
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

  // Авто-скролл по requestAnimationFrame. Лента дублируется в JSX —
  // когда scrollLeft проезжает половину ширины (конец первого набора),
  // мгновенно сбрасываемся на 0: дубль второй половины совпадает с
  // началом, стык не виден.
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
  // drag / hover). Через AUTOSCROLL_RESUME_MS после последнего события
  // авто-скролл возобновляется.
  const pauseAutoscroll = useCallback(() => {
    pausedRef.current = true;
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    resumeTimerRef.current = setTimeout(() => {
      pausedRef.current = false;
    }, AUTOSCROLL_RESUME_MS);
  }, []);

  return (
    <section className={styles.card} aria-label={t("title")}>
      <header className={styles.head}>
        <div className={styles.headLeft}>
          <h3 className={styles.title}>{t("title")}</h3>
          <span className={pillCls}>{pillText}</span>
        </div>
        <button
          type="button"
          className={styles.refreshBtn}
          onClick={handleRefreshClick}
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
      </header>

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
    </section>
  );
}

// Один ряд: иконка-статус + лейбл (+ деталь при BAD) горизонтально.
// ariaHidden=true передаётся дубликату для marquee — скринридеры
// не должны читать одно и то же дважды.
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

  const detail =
    check.status === "bad" && check.detailKey
      ? check.values
        ? translate(check.detailKey).replace("{values}", check.values)
        : translate(check.detailKey)
      : null;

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
