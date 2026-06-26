"use client";

import { useTranslations } from "next-intl";
import { StepFooter } from "@/widgets/client/rent/flow";
import type { StepProps } from "../../model/step-registry";
import styles from "./contract-step.module.scss";

export function StartStep({ onContinue, progress }: StepProps) {
  const t = useTranslations("clientRentFlow");
  return (
    <div className={styles.wrap} data-scroll-container>
      <div className={styles.body}>
        <div className={styles.docCard}>
          <h2 className={styles.title}>{t("start.title")}</h2>
          <p className={styles.desc}>{t("start.desc")}</p>
        </div>
      </div>

      <StepFooter
        primaryLabel={t("start.cta")}
        onPrimary={onContinue}
        progress={progress ?? undefined}
      />
    </div>
  );
}
