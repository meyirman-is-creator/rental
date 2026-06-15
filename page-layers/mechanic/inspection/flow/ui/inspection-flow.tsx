"use client";

import { ChevronLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useInspectionState } from "@/features/mechanic/inspection/flow/state/hooks/use-inspection-state";
import { STEP_ORDER, stepProgress } from "../model/step-meta";
import { useStepperPosition } from "../model/use-stepper-position";
import { DONE_COMPONENT, STEP_REGISTRY } from "../model/step-registry";
import styles from "./inspection-flow.module.scss";

interface Props {
  rentalId: string;
}

// Главный экран осмотра. Один экран, степ-машина на state.next_step.
// Никаких отдельных роутов на шаг.
export function InspectionFlow({ rentalId }: Props) {
  const router = useRouter();
  const t = useTranslations("mechanicInspectionFlow");
  const { state, loading, error } = useInspectionState(rentalId);
  const { current, clearOverride } = useStepperPosition(state);

  if (loading && !state) {
    return <div className={styles.loader}>{t("loading")}</div>;
  }
  if (error && !state) {
    return (
      <div className={styles.loader}>
        <p>{t("loadError")}</p>
        <p className={styles.err}>{error}</p>
      </div>
    );
  }
  if (!state) return null;

  const isDone =
    state.status === "COMPLETED" || state.status === "CANCELLED" || !current;

  const Step = current ? STEP_REGISTRY[current] : null;
  const stepLabelKey = (current ?? "complete") as
    | (typeof STEP_ORDER)[number];
  // Прогресс считается фазами (before / after) — `step-meta.stepProgress`.
  // На «Завершении» (done-стейте) прогресс не показываем — экран
  // финальный, шкала ни к чему.
  const progress = current
    ? {
        label: t(`steps.${stepLabelKey}`),
        ...stepProgress(current),
      }
    : null;

  // Колбэк «Далее» в фото-шагах: после успешного шага бэк уже отдал
  // свежий state с обновлённым next_step. Локальное наложение надо
  // сбросить, чтобы степпер уехал вперёд.
  const handleContinue = () => clearOverride();

  return (
    <div className={styles.screen}>
      <header className={styles.head}>
        <button
          type="button"
          className={styles.back}
          onClick={() => router.back()}
          aria-label={t("back")}
        >
          <ChevronLeft size={20} aria-hidden />
        </button>
      </header>

      <main className={styles.main}>
        {isDone ? (
          <DONE_COMPONENT state={state} />
        ) : Step ? (
          <Step
            state={state}
            onContinue={handleContinue}
            progress={progress}
          />
        ) : null}
      </main>
    </div>
  );
}
