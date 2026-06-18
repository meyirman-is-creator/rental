"use client";

import { Wrench } from "lucide-react";
import { useTranslations } from "next-intl";
import type { InspectionState } from "@/entities/mechanic/inspection/flow";
import { useStartInspectionV2 } from "@/features/mechanic/inspection/flow/start/hooks/use-start-inspection";
import {
  StepFooter,
  type StepFooterProgress,
} from "@/widgets/mechanic/inspection/flow/step-footer/ui/step-footer";
import styles from "./start-step.module.scss";

interface Props {
  state: InspectionState;
  progress: StepFooterProgress | null;
}

export function StartStep({ state, progress }: Props) {
  const t = useTranslations("mechanicInspectionFlow.start");
  const { start, pending, error } = useStartInspectionV2(state.rental_id);

  return (
    <div className={styles.wrap} data-scroll-container>
      <div className={styles.body}>
        <div className={styles.icon}>
          <Wrench size={28} aria-hidden />
        </div>
        <h2 className={styles.title}>{t("title")}</h2>
        <p className={styles.desc}>{t("desc")}</p>
      </div>

      <StepFooter
        primaryLabel={t("primary")}
        onPrimary={() => void start()}
        primaryLoading={pending}
        progress={progress ?? undefined}
        hint={error ? <span className={styles.err}>{error}</span> : null}
      />
    </div>
  );
}
