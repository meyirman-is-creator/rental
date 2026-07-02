"use client";

import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import {
  Check,
  ChevronsRight,
  Loader2,
  Lock,
  LockOpen,
} from "lucide-react";
import { useTranslations } from "next-intl";
import type { InspectionTelemetry } from "@/entities/mechanic/inspection/flow";
import styles from "./lock-status-bar.module.scss";

interface Props {
  /** Свежий snapshot телеметрии. null до первого ответа /telemetry. */
  data: InspectionTelemetry | null;
  /** Идёт отправка команды в данный момент. */
  pending: boolean;
  /** Нажатие на CTA — посылает manual close_locks или open_locks
   *  (см. `mode`). Название `onClose` оставлено для обратной
   *  совместимости — семантически «submit жеста». */
  onClose: () => void;
  /**
   * "close" (по умолчанию) — CTA «Закрыть замки», ok=locked / warn=open.
   * Используется на after-фазе (готовим машину к возврату).
   *
   * "open" — CTA «Открыть замки», ok=open / warn=locked. Используется
   * на before-фазе interior-шага (перед посадкой в машину для съёмки
   * салона нужно, чтобы двери были открыты).
   */
  mode?: "close" | "open";
}

// Дотащил «до конца» начиная с этого значения (0..1) — считаем что
// механик подтвердил действие. 0.85 — компромисс между «случайный
// тап → не сработает» и «не нужно докручивать до самого края».
const COMMIT_THRESHOLD = 0.85;
const THUMB_DIAMETER = 52;
const THUMB_PAD = 4;

// Полоса «Замки» — приоритетный индикатор закрытости замков поверх
// общего VehicleStateCard'а:
//   ┌──────────────────────────────────────────┐
//   │ [icon]  ЗАМКИ                            │
//   │         Нет данных                       │
//   │         подсказка…                       │
//   ├──────────────────────────────────────────┤
//   │ [🔒]──────────►          ──── [🔓]      │ ← swipe-to-confirm
//   └──────────────────────────────────────────┘
//
// CTA вместо обычной кнопки — слайдер «Закрыть замки»: ползунок тащится
// слева направо, при достижении ~85% летит close_locks. Не дотащил —
// возврат влево. Этот паттерн защищает от случайного нажатия (особенно
// важно потому что close_locks меняет физическое состояние машины) и
// одновременно делает целевое действие крупной зоной для пальца.
//
// Refresh нет — он в VehicleStateCard ниже (общий `useTelemetryWarning`).
export function LockStatusBar({ data, pending, onClose, mode = "close" }: Props) {
  const t = useTranslations("mechanicInspectionFlow.lockStatus");

  // Сводный статус замков: central_locks_locked — самый надёжный сигнал.
  const locked = deriveLocked(data);
  // Целевое состояние (то, к которому механик ведёт CTA): для close-mode
  // хотим `locked=true`, для open-mode — `locked=false`.
  const desiredLocked = mode === "close";
  // variant показывает достигнута ли цель:
  //   ok — цель достигнута, warn — надо ещё жестом отправить команду.
  const variant: "ok" | "warn" | "unknown" =
    locked == null
      ? "unknown"
      : locked === desiredLocked
        ? "ok"
        : "warn";

  const Icon = locked === false ? LockOpen : Lock;
  const valueClass =
    locked === false
      ? styles.valueOpen
      : locked === true
        ? styles.valueClosed
        : styles.valueUnknown;
  const iconClass =
    variant === "ok"
      ? styles.iconOk
      : variant === "warn"
        ? styles.iconWarn
        : styles.iconUnknown;

  // Тексты меняем по mode: open-режим требует своих строк, чтобы
  // подсказка и лейбл ползунка соответствовали действию.
  const hintText = mode === "open" ? t("hintOpen") : t("hint");
  const actionText = mode === "open" ? t("actionOpen") : t("action");
  const actionPendingText =
    mode === "open" ? t("actionOpenPending") : t("actionPending");

  // ─── Slide-to-confirm ────────────────────────────────────────────
  const trackRef = useRef<HTMLDivElement>(null);
  // Активный drag: id указателя, точка старта (X), стартовая позиция
  // ползунка (0..1) и travel в пикселях (вычисляем один раз на старте
  // — track ширина в процессе не меняется).
  const dragRef = useRef<{
    id: number;
    startX: number;
    startPos: number;
    travel: number;
  } | null>(null);
  const [pos, setPos] = useState(0);
  // committing = true сразу после того как механик дотащил ползунок до
  // конца. Пока висит committing — показываем спиннер/чек, ползунок
  // зафиксирован на правом краю. Когда `pending` уйдёт в false (cmd
  // отработал) — короткая пауза и возврат влево.
  const [committing, setCommitting] = useState(false);

  useEffect(() => {
    if (!pending && committing) {
      const tm = setTimeout(() => {
        setCommitting(false);
        setPos(0);
      }, 700);
      return () => clearTimeout(tm);
    }
  }, [pending, committing]);

  const startDrag = (e: PointerEvent<HTMLButtonElement>) => {
    if (pending || committing) return;
    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    const travel = Math.max(0, rect.width - THUMB_DIAMETER - THUMB_PAD * 2);
    dragRef.current = {
      id: e.pointerId,
      startX: e.clientX,
      startPos: pos,
      travel,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const moveDrag = (e: PointerEvent<HTMLButtonElement>) => {
    const d = dragRef.current;
    if (!d || d.id !== e.pointerId || d.travel <= 0) return;
    const delta = (e.clientX - d.startX) / d.travel;
    const next = Math.min(1, Math.max(0, d.startPos + delta));
    setPos(next);
  };

  const endDrag = (e: PointerEvent<HTMLButtonElement>) => {
    const d = dragRef.current;
    if (!d || d.id !== e.pointerId) return;
    dragRef.current = null;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // pointer уже мог быть отпущен — игнорируем.
    }
    if (pos >= COMMIT_THRESHOLD) {
      setPos(1);
      setCommitting(true);
      onClose();
    } else {
      setPos(0);
    }
  };

  // a11y fallback — Enter/Space сразу коммитят, без drag-жеста.
  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (pending || committing) return;
      setPos(1);
      setCommitting(true);
      onClose();
    }
  };

  const dragging = dragRef.current !== null;
  const disabled = pending || committing;
  // Когда командуем — спиннер; когда команда отработала и идёт пауза
  // перед возвратом — галка; когда механик докрутил до конца до самого
  // commit'а — тоже галка (визуальное подтверждение); иначе стрелки.
  const showSpinner = pending && committing;
  const showCheck =
    (!pending && committing) || pos >= COMMIT_THRESHOLD;

  return (
    <section className={styles.bar} aria-label={t("title")}>
      <div className={styles.head}>
        <span className={`${styles.icon} ${iconClass}`} aria-hidden>
          <Icon size={22} strokeWidth={2.4} />
        </span>
        <div className={styles.textBlock}>
          <span className={styles.label}>{t("title")}</span>
          <span className={`${styles.value} ${valueClass}`}>
            {locked === true
              ? t("statusClosed")
              : locked === false
                ? t("statusOpen")
                : t("statusUnknown")}
          </span>
          <span className={styles.hint}>{hintText}</span>
        </div>
      </div>

      <div
        ref={trackRef}
        className={`${styles.slider} ${disabled ? styles.sliderDisabled : ""}`}
        role="group"
        aria-label={actionText}
      >
        <div
          className={styles.sliderFill}
          style={{
            width: `calc(${pos * 100}% + ${THUMB_PAD * 2}px)`,
            transition: dragging
              ? "none"
              : "width 0.28s cubic-bezier(0.2, 0.8, 0.2, 1)",
          }}
          aria-hidden
        />
        <span
          className={`${styles.sliderEdge} ${styles.sliderEdgeLeft}`}
          aria-hidden
        >
          <Lock size={18} strokeWidth={2.2} />
        </span>
        <span
          className={`${styles.sliderEdge} ${styles.sliderEdgeRight}`}
          aria-hidden
        >
          <LockOpen size={18} strokeWidth={2.2} />
        </span>
        <span
          className={styles.sliderLabel}
          style={{ opacity: Math.max(0, 1 - pos * 1.6) }}
          aria-hidden
        >
          {pending || committing ? actionPendingText : actionText}
        </span>
        <button
          type="button"
          className={`${styles.sliderThumb} ${
            showCheck ? styles.sliderThumbDone : ""
          }`}
          style={{
            left: `calc(${THUMB_PAD}px + (100% - ${
              THUMB_DIAMETER + THUMB_PAD * 2
            }px) * ${pos})`,
            transition: dragging
              ? "none"
              : "left 0.28s cubic-bezier(0.2, 0.8, 0.2, 1), background 0.18s ease",
          }}
          onPointerDown={startDrag}
          onPointerMove={moveDrag}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onKeyDown={onKeyDown}
          disabled={disabled}
          aria-label={actionText}
          aria-busy={pending || committing || undefined}
        >
          {showSpinner ? (
            <Loader2 size={22} strokeWidth={2.4} className={styles.spin} />
          ) : showCheck ? (
            <Check size={22} strokeWidth={2.6} />
          ) : (
            <ChevronsRight size={22} strokeWidth={2.4} />
          )}
        </button>
      </div>
    </section>
  );
}

function deriveLocked(data: InspectionTelemetry | null): boolean | null {
  if (!data) return null;
  if (data.central_locks_locked != null) {
    return Boolean(data.central_locks_locked);
  }
  const doors = [
    data.front_left_door_locked,
    data.front_right_door_locked,
    data.rear_left_door_locked,
    data.rear_right_door_locked,
  ];
  if (doors.every((d) => d === true)) return true;
  if (doors.some((d) => d === false)) return false;
  return null;
}
