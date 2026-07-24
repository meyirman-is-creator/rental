"use client";

import { Car } from "lucide-react";
import { useTranslations } from "next-intl";
import type { RentTelemetry } from "@/entities/client/rent/drive";
import { useKeyRemoteState } from "@/features/client/rent/drive/key/hooks/use-key-remote-state";
import { useTrackClientCommand } from "@/widgets/client/rent/shared/command-overlay";
import { getImageUrl } from "@/shared/utils/imageUtils";
import styles from "./key-remote-card.module.scss";

interface Props {
  rentalId: string;
  carName: string;
  carPhoto: string | null;
  telemetry: RentTelemetry | null;
  /** Роль клиента — для owner после первой interior-фотки toggle
   *  прячется (селфи owner не делает). */
  isOwner: boolean;
  /** `checklist.after_selfie.ok` — для рентера это и есть порог. */
  selfieDone: boolean;
  /** `checklist.after_interior.have > 0` — для owner это порог. */
  interiorHasPhoto: boolean;
  /** `checklist.guide_read.ok` — после ack гайда замки залочены до
   *  завершения аренды. */
  guideRead: boolean;
  /** `state.return_started_at != null` — клиент нажал «Вернуть машину».
   *  С этого момента бэк режет open_locks (409 return_already_started)
   *  и give_key/take_key. Нужно, чтобы UI не рендерил кнопку unlock,
   *  на которую юзер тапал и получал невнятную «Не удалось отправить
   *  команду». Кнопка lock (close_locks) остаётся живой. */
  returnStarted: boolean;
}

export function KeyRemoteCard({
  rentalId,
  carName,
  carPhoto,
  telemetry,
  isOwner,
  selfieDone,
  interiorHasPhoto,
  guideRead,
  returnStarted,
}: Props) {
  const t = useTranslations("clientRentDrive.keyRemote");
  const {
    issued,
    locked,
    pending,
    error,
    toggleKey,
    lock,
    unlock,
    toggleKeyDisabled,
    unlockDisabled,
    lockDisabled,
  } = useKeyRemoteState(rentalId, telemetry, {
    isOwner,
    selfieDone,
    interiorHasPhoto,
    guideRead,
    returnStarted,
  });
  // Отправляем состояния команды в full-screen overlay клиента
  // (`ClientCommandStatusProvider` живёт на корне Drive-страницы).
  useTrackClientCommand(pending, error);

  const toggleBusy = pending === "give_key" || pending === "take_key";
  const lockBusy = pending === "close_locks";
  const unlockBusy = pending === "open_locks";

  const photoSrc = carPhoto ? getImageUrl(carPhoto) ?? carPhoto : null;

  // Модель для дисплея ключа — используем полное имя, upper-case.
  const displayModel = (carName || t("fallbackCar")).toUpperCase();

  // Скрываем нижний .titleBlock, когда экран ключа сам показывает статус
  // «Готов к запуску». Во всех остальных случаях (спящий, залоченный,
  // фаза с фиксированными замками) — .titleBlock остаётся.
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
        {/* Pill двухфазный: до селфи/фото салона — статус ключа,
            после — статус замков. Логика без изменений. */}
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
              <span className={styles.watermarkBrand}>AZV</span>
              <span className={styles.watermarkSub}>
                <span className={styles.watermarkDot} aria-hidden />
                {t("display.readyToStart")}
              </span>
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

          {!unlockDisabled ? (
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
            </>
          ) : null}

          {!lockDisabled ? (
            <>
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
        {lockDisabled ? t("hintLocked") : t("hint")}
      </p>

      {error ? <p className={styles.error}>{t("error")}</p> : null}
    </section>
  );
}
