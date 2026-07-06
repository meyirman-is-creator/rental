"use client";

import { Car } from "lucide-react";
import { useTranslations } from "next-intl";
import type {
  InspectionTelemetry,
  NextStep,
} from "@/entities/mechanic/inspection/flow";
import { useKeyRemoteState } from "@/features/mechanic/inspection/control/key/use-key-remote-state";
import { useTrackMechanicCommand } from "@/widgets/mechanic/inspection/shared/command-overlay";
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

// Пульт ключа — новый визуал (симметричный клиентскому drive-виджету):
// брелок с центральным чёрным дисплеем, тремя хит-зонами (logo/unlock/lock)
// и пунктирными выносками. Код продублирован намеренно (не переиспользуем
// клиентский, чтобы mechanic-контур остался независимым).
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
  // Отправляем pending/error в полноэкранный overlay
  // (`MechanicCommandStatusProvider` живёт на корне пульта).
  useTrackMechanicCommand(pending, error);

  const toggleBusy = pending === "give_key" || pending === "take_key";
  const lockBusy = pending === "close_locks";
  const unlockBusy = pending === "open_locks";

  const photoSrc = carPhoto ? getImageUrl(carPhoto) ?? carPhoto : null;

  // Модель для дисплея ключа — полное имя, upper-case.
  const displayModel = (carName || t("fallbackCar")).toUpperCase();

  // Скрываем нижний .titleBlock, когда экран ключа сам показывает статус
  // «Готов к запуску». Во всех остальных случаях .titleBlock остаётся.
  const hideTitleBlock = !toggleKeyDisabled && issued;

  return (
    <section className={styles.card} aria-label={t("eyebrow")}>
      <header className={styles.header}>
        <div className={styles.headerIcon} aria-hidden>
          {photoSrc ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={photoSrc}
              alt=""
              className={styles.headerIconImg}
              loading="lazy"
            />
          ) : (
            <Car size={22} strokeWidth={2.2} />
          )}
        </div>
        <div className={styles.headerText}>
          <span className={styles.eyebrow}>{t("eyebrow")}</span>
          <span className={styles.carName}>{carName || t("fallbackCar")}</span>
        </div>
        {/* Pill двухфазный: до after-селфи — статус ключа; после — статус
            замков (тогда toggle недоступен, показываем locked/unlocked). */}
        {!toggleKeyDisabled ? (
          <span
            className={`${styles.statusPill} ${issued ? styles.statusIssued : styles.statusHidden}`}
          >
            <span className={styles.statusDot} aria-hidden />
            {issued ? t("status.issued") : t("status.hidden")}
          </span>
        ) : (
          <span
            className={`${styles.statusPill} ${locked ? styles.statusLocked : styles.statusUnlocked}`}
          >
            <span className={styles.statusDot} aria-hidden />
            {locked ? t("status.locked") : t("status.unlocked")}
          </span>
        )}
      </header>

      {/* Встроенный таймер активного осмотра под header'ом. compact=true
          снимает с него собственный фон/padding/радиус — таймер
          «ложится» прямо на карточку брелка. */}
      {acceptedAt ? (
        <InspectionTimer
          acceptedAt={acceptedAt}
          startedAt={startedAt}
          limitSeconds={inspectionLimitSeconds}
          compact
        />
      ) : null}

      <div className={styles.stage}>
        <div className={styles.keyFrame}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/pipeline/new_key.png"
            alt=""
            className={styles.keyImg}
            draggable={false}
          />

          {/* Оверлей чёрного дисплея ключа */}
          <div className={styles.display} aria-hidden>
            <div
              className={`${styles.watermark} ${issued ? styles.watermarkFaded : ""}`}
            >
              <span>AZV</span>
            </div>
            <div
              className={`${styles.displayActive} ${issued ? styles.displayActiveOn : ""}`}
            >
              <span className={styles.modelLine}>{displayModel}</span>
              <span className={styles.readyLine}>
                <span className={styles.dot} aria-hidden />
                {t("display.readyStatus")}
              </span>
            </div>
            <div
              className={`${styles.glow} ${issued ? styles.glowOn : ""}`}
              aria-hidden
            />
          </div>

          {/* Три интерактивные зоны + пунктирные выноски.
              Порядок в DOM: <button> → <div .leader> → <span .hint>,
              чтобы работал CSS-селектор `.hit:hover + .leader + .hint`.
              Гейтинг — через рендер, а не через disabled. */}
          {!toggleKeyDisabled ? (
            <>
              <button
                type="button"
                className={`${styles.hit} ${styles.hitLogo}`}
                onClick={() => {
                  if (toggleBusy) return;
                  void toggleKey();
                }}
                disabled={toggleBusy}
                aria-label={
                  issued ? t("labels.hideKey") : t("labels.showKey")
                }
              />
              <div
                className={`${styles.leader} ${styles.leaderLogo}`}
                aria-hidden
              />
              <span className={`${styles.hint} ${styles.hintLogo}`}>
                {issued ? t("labels.hideKey") : t("labels.showKey")}
              </span>
            </>
          ) : null}

          {!locksDisabled ? (
            <>
              <button
                type="button"
                className={`${styles.hit} ${styles.hitUnlock}`}
                onClick={() => {
                  if (unlockBusy) return;
                  void unlock();
                }}
                disabled={unlockBusy}
                aria-label={t("labels.unlock")}
              />
              <div
                className={`${styles.leader} ${styles.leaderUnlock}`}
                aria-hidden
              />
              <span className={`${styles.hint} ${styles.hintUnlock}`}>
                {t("tap.open")}
              </span>

              <button
                type="button"
                className={`${styles.hit} ${styles.hitLock}`}
                onClick={() => {
                  if (lockBusy) return;
                  void lock();
                }}
                disabled={lockBusy}
                aria-label={t("labels.lock")}
              />
              <div
                className={`${styles.leader} ${styles.leaderLock}`}
                aria-hidden
              />
              <span className={`${styles.hint} ${styles.hintLock}`}>
                {t("tap.close")}
              </span>
            </>
          ) : null}
        </div>

        {hideTitleBlock ? null : (
          <div className={styles.titleBlock}>
            <p className={styles.title}>
              {toggleKeyDisabled
                ? locked
                  ? t("state.lockedTitle")
                  : t("state.unlockedTitle")
                : issued
                  ? t("state.issuedTitle")
                  : t("state.hiddenTitle")}
            </p>
            <p className={styles.sub}>
              {toggleKeyDisabled
                ? locked
                  ? t("state.lockedSub")
                  : t("state.unlockedSub")
                : issued
                  ? t("state.issuedSub")
                  : t("state.hiddenSub")}
            </p>
          </div>
        )}
      </div>

      <p className={styles.bottomHint}>
        {locksDisabled ? t("hintLocked") : t("hint")}
      </p>

      {error ? <p className={styles.error}>{error}</p> : null}
    </section>
  );
}
