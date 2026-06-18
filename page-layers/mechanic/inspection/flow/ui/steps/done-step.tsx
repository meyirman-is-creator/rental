"use client";

import { CheckCircle2, XCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import type { InspectionState } from "@/entities/mechanic/inspection/flow";
import { StepFooter } from "@/widgets/mechanic/inspection/flow/step-footer/ui/step-footer";
import styles from "./done-step.module.scss";

// Финальный экран: COMPLETED или CANCELLED.
export function DoneStep({ state }: { state: InspectionState }) {
  const router = useRouter();
  const t = useTranslations("mechanicInspectionFlow.done");
  const cancelled = state.status === "CANCELLED";

  return (
    <div className={styles.wrap} data-scroll-container>
      <div className={styles.body}>
        <div className={cancelled ? styles.iconBad : styles.iconGood}>
          {cancelled ? (
            <XCircle size={36} aria-hidden />
          ) : (
            <CheckCircle2 size={36} aria-hidden />
          )}
        </div>
        <h2 className={styles.title}>
          {cancelled ? t("cancelledTitle") : t("completedTitle")}
        </h2>
        <p className={styles.desc}>
          {cancelled ? t("cancelledDesc") : t("completedDesc")}
        </p>
      </div>

      <StepFooter
        primaryLabel={t("backToList")}
        onPrimary={() => router.push("/mechanic/vehicles/list")}
      />
    </div>
  );
}
