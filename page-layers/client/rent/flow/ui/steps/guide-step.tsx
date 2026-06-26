"use client";

import { useTranslations } from "next-intl";
import { useAckRentGuide } from "@/features/client/rent/flow/guide/use-ack-guide";
import { StepFooter } from "@/widgets/client/rent/flow";
import type { StepProps } from "../../model/step-registry";
import styles from "./guide-step.module.scss";

export function GuideStep({ rentalId, onContinue, progress }: StepProps) {
  const t = useTranslations("clientRentFlow");
  const { run, pending, error } = useAckRentGuide(rentalId);
  const stepKeys: ReadonlyArray<"1" | "2" | "3" | "4" | "5"> = [
    "1",
    "2",
    "3",
    "4",
    "5",
  ];

  const onAck = async () => {
    await run();
    onContinue();
  };

  return (
    <div className={styles.wrap} data-scroll-container>
      <div className={styles.body}>
        <section className={styles.card}>
          <ol className={styles.steps}>
            {stepKeys.map((key) => (
              <li key={key} className={styles.step}>
                <span className={styles.stepNumber} aria-hidden>
                  {key}
                </span>
                <span className={styles.stepText}>
                  {t(`guide.steps.${key}`)}
                </span>
              </li>
            ))}
          </ol>

          <aside className={styles.important}>
            <span className={styles.importantIcon} aria-hidden>
              !
            </span>
            <div className={styles.importantBody}>
              <span className={styles.importantTitle}>{t("guide.title")}</span>
              <span className={styles.importantText}>{t("guide.important")}</span>
            </div>
          </aside>
        </section>
      </div>

      <StepFooter
        primaryLabel={pending ? t("guide.acking") : t("guide.ack")}
        onPrimary={onAck}
        primaryLoading={pending}
        progress={progress ?? undefined}
        hint={error ? <span className={styles.err}>{error}</span> : null}
      />
    </div>
  );
}
