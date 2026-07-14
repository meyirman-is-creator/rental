"use client";

import { useState } from "react";
import { ThumbsDown, ThumbsUp } from "lucide-react";
import { useTranslations } from "next-intl";
import type { InspectionState } from "@/entities/mechanic/inspection/flow";
import { useCompleteInspection } from "@/features/mechanic/inspection/flow/complete/hooks/use-complete-inspection";
import { useTelemetryWarning } from "@/features/mechanic/inspection/flow/complete/hooks/use-telemetry-warning";
import { useSendCommand } from "@/features/mechanic/inspection/flow/command/hooks/use-send-command";
import { useTrackMechanicCommand } from "@/widgets/mechanic/inspection/shared/command-overlay";
import { VehicleStateCard } from "@/widgets/mechanic/inspection/flow/vehicle-state";
import { LockStatusBar } from "@/widgets/mechanic/inspection/flow/lock-status-bar";
import {
  StepFooter,
  type StepFooterProgress,
} from "@/widgets/mechanic/inspection/flow/step-footer/ui/step-footer";
import styles from "./complete-step.module.scss";

interface Props {
  state: InspectionState;
  progress: StepFooterProgress | null;
}

export function CompleteStep({ state, progress }: Props) {
  const t = useTranslations("mechanicInspectionFlow.complete");
  // Like/Dislike вместо прежних 5 звёзд:
  //   like → rating=5, dislike → rating=1.
  // Дефолт null — механик обязан выбрать. Primary «Завершить» disabled,
  // пока null; в подсказке footer'а — короткая инструкция, что выбрать.
  // Бэк `/complete` всё так же принимает int 1..5 — серёдка не нужна.
  const [rating, setRating] = useState<number | null>(null);
  const [comment, setComment] = useState<string>("");
  const { complete, pending, error } = useCompleteInspection(state.rental_id);
  // Polling 2 с по умолчанию (см. use-telemetry-warning). VehicleStateCard
  // сама считает 7 проверок из data.* и красит pill.
  const telemetry = useTelemetryWarning(state.rental_id, { enabled: true });
  // Ручная команда close_locks на финальном шаге — симметрично exterior:
  // после guide.read авто-close уже прошёл, но на этом шаге механик может
  // ещё раз проверить/перезакрыть двери перед /complete. Один слайдер
  // на всё, состояние тянем из общего useKeyRemoteState/useSendCommand.
  const cmd = useSendCommand(state.rental_id);
  useTrackMechanicCommand(cmd.pending, cmd.error);
  const closeLocksPending = cmd.pending === "close_locks";

  return (
    <div className={styles.wrap} data-scroll-container>
      <div className={styles.body}>
        {/* title/desc вынесены в page-header (inspection-flow) через
            stepHeaderKeys("complete") → { "complete.title", "complete.desc" }. */}

        {/* Ручная close_locks на финальном шаге. Слайдер защищает от
            случайного нажатия. VehicleStateCard ниже покажет реальный
            статус после того, как команда отработает. */}
        <LockStatusBar
          data={telemetry.data}
          pending={closeLocksPending}
          onClose={() => void cmd.send("close_locks")}
        />

        <VehicleStateCard
          data={telemetry.data}
          pending={telemetry.pending}
          onRefresh={() => void telemetry.hardRefresh()}
        />

        <div className={styles.ratingLabel}>
          <span>{t("ratingLabel")}</span>
          <span className={styles.required} aria-hidden>
            *
          </span>
        </div>
        <div className={styles.rating}>
          <button
            type="button"
            className={`${styles.thumbBtn} ${styles.thumbBtnLike} ${rating === 5 ? styles.thumbBtnActive : ""}`}
            onClick={() => setRating(5)}
            aria-pressed={rating === 5}
            aria-label={t("like")}
          >
            <ThumbsUp size={22} strokeWidth={2.2} aria-hidden />
            <span>{t("like")}</span>
          </button>
          <button
            type="button"
            className={`${styles.thumbBtn} ${styles.thumbBtnDislike} ${rating === 1 ? styles.thumbBtnActive : ""}`}
            onClick={() => setRating(1)}
            aria-pressed={rating === 1}
            aria-label={t("dislike")}
          >
            <ThumbsDown size={22} strokeWidth={2.2} aria-hidden />
            <span>{t("dislike")}</span>
          </button>
        </div>

        <label className={styles.field}>
          <span className={styles.fieldLabel}>{t("commentLabel")}</span>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            maxLength={255}
            rows={3}
            placeholder={t("commentPlaceholder")}
          />
        </label>
      </div>

      <StepFooter
        // Пока рейтинг не выбран — на кнопке стоит короткая инструкция
        // («Поставьте лайк или дизлайк»), сама кнопка disabled. После
        // выбора лейбл переключается на нормальный «Завершить».
        primaryLabel={rating == null ? t("primaryDisabledHint") : t("primary")}
        onPrimary={() => {
          if (rating == null) return;
          void complete({ rating, comment: comment.trim() || undefined });
        }}
        primaryDisabled={rating == null}
        primaryLoading={pending}
        progress={progress ?? undefined}
        hint={error ? <span className={styles.err}>{error}</span> : null}
      />
    </div>
  );
}
