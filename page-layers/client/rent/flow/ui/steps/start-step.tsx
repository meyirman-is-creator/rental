"use client";

import { useTranslations } from "next-intl";
import { useStartRentalRide } from "@/features/client/rent/flow/start/use-start-rental-ride";
import { StepFooter } from "@/widgets/client/rent/flow";
import type { StepProps } from "../../model/step-registry";
import styles from "./contract-step.module.scss";

export function StartStep({ rentalId, onContinue, progress }: StepProps) {
  const t = useTranslations("clientRentFlow");
  const { run, pending, error } = useStartRentalRide(rentalId);

  const onStart = async () => {
    await run();
    onContinue();
  };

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
        onPrimary={onStart}
        primaryLoading={pending}
        progress={progress ?? undefined}
        hint={error ? <span className={styles.err}>{error}</span> : null}
      />
    </div>
  );
}
