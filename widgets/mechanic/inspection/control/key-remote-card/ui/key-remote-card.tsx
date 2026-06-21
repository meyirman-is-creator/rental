"use client";

import { LuCar } from "react-icons/lu";
import { useTranslations } from "next-intl";
import type {
  InspectionTelemetry,
  NextStep,
} from "@/entities/mechanic/inspection/flow";
import { useKeyRemoteState } from "@/features/mechanic/inspection/control/key/use-key-remote-state";
import { InspectionTimer } from "@/widgets/mechanic/inspection/overview";
import { getImageUrl } from "@/shared/utils/imageUtils";
import styles from "./key-remote-card.module.scss";

interface Props {
  rentalId: string;
  carName: string;
  carPhoto: string | null;
  telemetry: InspectionTelemetry | null;
  /** Время приёма машины на осмотр — для встроенного таймера. */
  acceptedAt: string | null;
  /** Время нажатия «Начать осмотр» (IN_USE). null до старта. */
  startedAt: string | null;
  /** Серверный лимит на осмотр (сек). */
  inspectionLimitSeconds: number;
  /**
   * Текущий next_step из /overview — нужен, чтобы понять, какие команды
   * пульта уже отработали автоматически:
   *   - после `photos.after.selfie` бэк отправил `take_key` →
   *     запрещаем toggle ключа;
   *   - после `guide.read` ack-эндпоинт отправил `close_locks` →
   *     запрещаем open_locks / close_locks.
   */
  nextStep: NextStep | null;
}

// Пульт ключа — стилизованный брелок с тремя кликабельными зонами и
// тремя текстовыми лейблами. Композиция повторяет макет
// `Пульт ключа (offline).html`:
//
//   ┌─ header (car icon + name + status pill «Ключ выдан/скрыт») ─┐
//   │ ┌─ stage (white) ─────────────────────────────────────────┐ │
//   │ │ [blade]   [fob image]   ←─ leader ─→ Показать ключ      │ │
//   │ │ [zone-toggle] [zone-close] ←─ leader ─→ Закрыть замки   │ │
//   │ │ [zone-open]                ←─ leader ─→ Открыть замки   │ │
//   │ │              title «Ключ выдан / скрыт»                 │ │
//   │ │              sub «Двигатель можно завести / нельзя»     │ │
//   │ └─────────────────────────────────────────────────────────┘ │
//   │ hint «Ключ управляет запуском двигателя · замки — двери»    │
//   └─────────────────────────────────────────────────────────────┘
//
// Состояние:
//   - issued — последнее `give_key`/`take_key` из `/events`, optimistic
//     при отправке команды.
//   - locked — если в проп `telemetry` пришло значение, выводим из
//     `central_locks_locked` (или агрегата по 4 дверям); если null
//     (как сейчас на control-page, где `/telemetry` отключён) — берём
//     оптимистичный локальный state из `useKeyRemoteState`, который
//     синхронно переключается при close_locks / open_locks.
//
// Команды через `useKeyRemoteState` → `POST /command`. Бэк сам ставит
// атомарную Celery-таску (`send_give_key_task` и т.д.).
export function KeyRemoteCard({
  rentalId,
  carName,
  carPhoto,
  telemetry,
  acceptedAt,
  startedAt,
  inspectionLimitSeconds,
  nextStep,
}: Props) {
  const t = useTranslations("mechanicInspectionControl.keyRemote");
  const {
    issued,
    locked,
    pending,
    error,
    toggleKey,
    lock,
    unlock,
    toggleKeyDisabled,
    locksDisabled,
  } = useKeyRemoteState(rentalId, telemetry, nextStep);

  const toggleBusy = pending === "give_key" || pending === "take_key";
  const lockBusy = pending === "close_locks";
  const unlockBusy = pending === "open_locks";

  // Полная блокировка действия = pending ИЛИ progress-flag (бэк уже
  // отработал эту команду автоматически).
  const toggleLocked = toggleBusy || toggleKeyDisabled;
  const lockLocked = lockBusy || locksDisabled;
  const unlockLocked = unlockBusy || locksDisabled;

  const photoSrc = carPhoto ? getImageUrl(carPhoto) ?? carPhoto : null;

  return (
    <section className={styles.card} aria-label={t("eyebrow")}>
      <header className={styles.header}>
        <div className={styles.headerIcon} aria-hidden>
          {photoSrc ? (
            <img
              src={photoSrc}
              alt=""
              className={styles.headerIconImg}
              loading="lazy"
            />
          ) : (
            <LuCar size={22} strokeWidth={2.2} />
          )}
        </div>
        <div className={styles.headerText}>
          <span className={styles.eyebrow}>{t("eyebrow")}</span>
          <span className={styles.carName}>{carName || t("fallbackCar")}</span>
        </div>
        <span
          className={`${styles.statusPill} ${issued ? styles.statusIssued : styles.statusHidden}`}
        >
          <span className={styles.statusDot} aria-hidden />
          {issued ? t("status.issued") : t("status.hidden")}
        </span>
      </header>

      {/* Встроенный таймер активного осмотра под header'ом. compact=true
          снимает с него собственный фон/padding/радиус — таймер
          «ложится» прямо на бежевый фон карточки брелка. */}
      {acceptedAt ? (
        <InspectionTimer
          acceptedAt={acceptedAt}
          startedAt={startedAt}
          limitSeconds={inspectionLimitSeconds}
          compact
        />
      ) : null}

      <div className={styles.stage}>
        <div className={styles.scene}>
          {/* Лезвие сначала, чтобы брелок мог его перекрыть верхней частью. */}
          <img
            src="/pipeline/key_of_car.png"
            alt=""
            className={`${styles.blade} ${issued ? styles.bladeOut : ""}`}
          />
          <img
            src="/pipeline/remote_control_of_car.png"
            alt=""
            className={styles.fob}
          />

          <div className={styles.overlay}>
            {/* Кликабельные SVG-зоны на физических кнопках брелока.
                viewBox/координаты — из макета (266×614 → 96×222px),
                чтобы попадание в кнопку было точным. */}
            <svg
              viewBox="0 0 266 614"
              className={styles.zones}
              aria-hidden
            >
              {toggleKeyDisabled ? null : (
                <circle
                  cx="89"
                  cy="45"
                  r="46"
                  className={`${styles.zone} ${issued ? styles.zoneRoundActive : styles.zoneRoundIdle}`}
                  onClick={() => {
                    if (toggleLocked) return;
                    void toggleKey();
                  }}
                />
              )}
              {locksDisabled ? null : (
                <>
                  <circle
                    cx="133"
                    cy="167"
                    r="49"
                    className={`${styles.zone} ${locked ? styles.zoneClosedActive : styles.zoneClosedIdle}`}
                    onClick={() => {
                      if (lockLocked) return;
                      void lock();
                    }}
                  />
                  <circle
                    cx="137"
                    cy="314"
                    r="49"
                    className={`${styles.zone} ${!locked ? styles.zoneOpenActive : styles.zoneOpenIdle}`}
                    onClick={() => {
                      if (unlockLocked) return;
                      void unlock();
                    }}
                  />
                </>
              )}
            </svg>

            {/* Dotted-leader-линии от каждой зоны к лейблу справа.
                Скрываем вместе с соответствующей зоной/лейблом — иначе
                болтаются «вникуда» после blocking-шагов. */}
            {toggleKeyDisabled ? null : (
              <div
                className={`${styles.leader} ${styles.leaderToggle}`}
                aria-hidden
              />
            )}
            {locksDisabled ? null : (
              <>
                <div
                  className={`${styles.leader} ${styles.leaderClose}`}
                  aria-hidden
                />
                <div
                  className={`${styles.leader} ${styles.leaderOpen}`}
                  aria-hidden
                />
              </>
            )}

            {toggleKeyDisabled ? null : (
              <button
                type="button"
                className={`${styles.label} ${styles.labelToggle}`}
                onClick={() => void toggleKey()}
                disabled={toggleLocked}
              >
                {issued ? t("labels.hideKey") : t("labels.showKey")}
              </button>
            )}
            {locksDisabled ? null : (
              <>
                <button
                  type="button"
                  className={`${styles.label} ${styles.labelClose}`}
                  onClick={() => void lock()}
                  disabled={lockLocked}
                >
                  {t("labels.lock")}
                </button>
                <button
                  type="button"
                  className={`${styles.label} ${styles.labelOpen}`}
                  onClick={() => void unlock()}
                  disabled={unlockLocked}
                >
                  {t("labels.unlock")}
                </button>
              </>
            )}
          </div>
        </div>

        <div className={styles.titleBlock}>
          <p className={styles.title}>
            {issued ? t("state.issuedTitle") : t("state.hiddenTitle")}
          </p>
          <p className={styles.sub}>
            {issued ? t("state.issuedSub") : t("state.hiddenSub")}
          </p>
        </div>
      </div>

      <p className={styles.hint}>{t("hint")}</p>

      {error ? <p className={styles.error}>{error}</p> : null}
    </section>
  );
}
