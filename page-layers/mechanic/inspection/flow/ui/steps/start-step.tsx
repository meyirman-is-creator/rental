"use client";

import { Wrench } from "lucide-react";
import { useTranslations } from "next-intl";
import type { InspectionState } from "@/entities/mechanic/inspection/v2";
import { useStartInspectionV2 } from "@/features/mechanic/inspection/start/hooks/use-start-inspection";
import { StepFooter } from "@/widgets/mechanic/inspection/step-footer/ui/step-footer";
import styles from "./start-step.module.scss";

export function StartStep({ state }: { state: InspectionState }) {
  const t = useTranslations("mechanicInspectionFlow.start");
  const { start, pending, error } = useStartInspectionV2(state.rental_id);

  return (
    <div className={styles.wrap}>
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
        hint={error ? <span className={styles.err}>{error}</span> : null}
      />
    </div>
  );
}
