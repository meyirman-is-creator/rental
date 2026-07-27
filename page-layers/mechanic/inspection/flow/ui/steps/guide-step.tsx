"use client";

import { useTranslations } from "next-intl";
import type { InspectionState } from "@/entities/mechanic/inspection/flow";
import { useAckGuide } from "@/features/mechanic/inspection/flow/guide/hooks/use-ack-guide";
import { useTelemetryWarning } from "@/features/mechanic/inspection/flow/complete/hooks/use-telemetry-warning";
import { GuideCard } from "@/widgets/mechanic/inspection/flow/guide-card";
import { VehicleStateCard } from "@/widgets/mechanic/inspection/flow/vehicle-state";
import {
  StepFooter,
  type StepFooterProgress,
} from "@/widgets/mechanic/inspection/flow/step-footer/ui/step-footer";
import styles from "./guide-step.module.scss";

interface Props {
  state: InspectionState;
  progress: StepFooterProgress | null;
}

// Шаг `guide.read` — обязательный гайд «Завершение аренды» между after-
// селфи и фото салона. По «Далее»: POST /guide/ack → бэк ставит timestamp
// + шлёт `close_locks`. Свежий state приходит из ответа и через
// `setInspectionState` уезжает в Redux; степпер уезжает дальше по
// новому `next_step`.
//
// Если шаг уже подтверждён (refresh / возврат): primary активна сразу,
// и `ack` идемпотентен на бэке — никаких лишних команд.
export function GuideStep({ state, progress }: Props) {
  const tStep = useTranslations("mechanicInspectionFlow.guide");
  const { ack, pending, error } = useAckGuide(state.rental_id);
  // Показываем живое состояние машины (двери/окна/капот/багажник) прямо
  // на гайде, чтобы механик видел позиции конкретных открытых элементов
  // до нажатия «Далее» (там уходит close_locks).
  const telemetry = useTelemetryWarning(state.rental_id, { enabled: true });

  const handleSubmit = async () => {
    await ack();
    // Дальше степпер сам уедет вперёд по новому next_step.
  };

  return (
    <div className={styles.wrap} data-scroll-container>
      <div className={styles.body}>
        <GuideCard />
        <VehicleStateCard
          data={telemetry.data}
          pending={telemetry.pending}
          onRefresh={() => void telemetry.hardRefresh()}
        />
      </div>

      <StepFooter
        primaryLabel={tStep("next")}
        onPrimary={handleSubmit}
        primaryLoading={pending}
        progress={progress ?? undefined}
        hint={error ? <span className={styles.err}>{error}</span> : null}
      />
    </div>
  );
}
