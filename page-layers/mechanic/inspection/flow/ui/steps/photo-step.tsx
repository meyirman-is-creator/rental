"use client";

import { useTranslations } from "next-intl";
import type {
  InspectionState,
  PhotoCategory,
  PhotoPhase,
} from "@/entities/mechanic/inspection/flow";
import { useUploadStep } from "@/features/mechanic/inspection/flow/photos/hooks/use-upload-step";
import { PhotoGrid } from "@/widgets/mechanic/inspection/flow/photo-grid/ui/photo-grid";
import {
  StepFooter,
  type StepFooterProgress,
} from "@/widgets/mechanic/inspection/flow/step-footer/ui/step-footer";
import { RetryButton } from "@/features/mechanic/inspection/flow/command/ui/retry-button";
import styles from "./photo-step.module.scss";

interface Props {
  state: InspectionState;
  phase: PhotoPhase;
  category: PhotoCategory;
  title: string;
  description: string;
  /** «Открыть ещё раз» (для exterior) — retry для замка, не для бизнес-эндпоинта. */
  showOpenRetry?: boolean;
  /** «Выдать ключ повторно» (для interior before — если ключ из selfie_exterior не прошёл). */
  showGiveKeyRetry?: boolean;
  /** Кнопка «Далее» в футере (доступна когда шаг ok). */
  onContinue: () => void;
  /** Фазовый прогресс для шапки в StepFooter. */
  progress: StepFooterProgress | null;
}

// Общий компонент-фотошаг. Читает счётчик из state.checklist, шлёт фото,
// после загрузки степпер сам уедет вперёд по новому next_step.
// Автоперехода при достижении порога нет — механик жмёт «Далее» сам.
export function PhotoStep(props: Props) {
  const tFlow = useTranslations("mechanicInspectionFlow");
  const tPhoto = useTranslations("mechanicInspectionFlow.photo");
  const key = pickChecklistKey(props.phase, props.category);
  const entry = props.state.checklist[key];
  const have = "have" in entry ? entry.have : 0;
  const need = "need" in entry ? entry.need : 0;
  const ok = entry.ok;

  const remaining = Math.max(0, need - have);
  const { captureAndUpload, reshootSelfie, pending, error } = useUploadStep({
    rentalId: props.state.rental_id,
    phase: props.phase,
    category: props.category,
    remaining,
    photoTitle: props.title,
  });

  const isSelfie = props.category === "selfie";
  const ctaLabel =
    have === 0
      ? tPhoto("capture")
      : isSelfie
        ? tPhoto("reshoot")
        : tPhoto("addMore");

  return (
    <div className={styles.wrap}>
      <div className={styles.body}>
        <header className={styles.header}>
          <h2 className={styles.title}>{props.title}</h2>
          <p className={styles.desc}>{props.description}</p>
        </header>

        <PhotoGrid
          have={have}
          need={need}
          onCapture={() => void captureAndUpload()}
          capturing={pending}
          primaryLabel={ctaLabel}
          uploadingLabel={tPhoto("uploading")}
        />

        {isSelfie && have > 0 ? (
          <button
            type="button"
            className={styles.reshoot}
            onClick={() => void reshootSelfie()}
            disabled={pending}
          >
            {tPhoto("reshootSelfie")}
          </button>
        ) : null}

        {(props.showOpenRetry || props.showGiveKeyRetry) && (
          <div className={styles.retries}>
            {props.showOpenRetry ? (
              <RetryButton
                rentalId={props.state.rental_id}
                command="open_doors"
              />
            ) : null}
            {props.showGiveKeyRetry ? (
              <RetryButton
                rentalId={props.state.rental_id}
                command="give_key"
              />
            ) : null}
          </div>
        )}
      </div>

      <StepFooter
        primaryLabel={tFlow("next")}
        onPrimary={props.onContinue}
        primaryDisabled={!ok}
        progress={props.progress ?? undefined}
        hint={error ? <span className={styles.err}>{error}</span> : null}
      />
    </div>
  );
}

type CountKey =
  | "before_selfie"
  | "before_exterior"
  | "before_interior"
  | "after_selfie"
  | "after_interior"
  | "after_exterior";

function pickChecklistKey(phase: PhotoPhase, category: PhotoCategory): CountKey {
  if (phase === "before") {
    if (category === "selfie") return "before_selfie";
    if (category === "exterior") return "before_exterior";
    return "before_interior";
  }
  if (category === "selfie") return "after_selfie";
  if (category === "exterior") return "after_exterior";
  return "after_interior";
}
