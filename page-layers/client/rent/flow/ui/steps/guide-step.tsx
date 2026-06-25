"use client";

import { useTranslations } from "next-intl";
import { useAckRentGuide } from "@/features/client/rent/flow/guide/use-ack-guide";
import type { StepProps } from "../../model/step-registry";
import styles from "./step.module.scss";

// Гайд «Завершение аренды». После ack бэк фиксирует client_guide_read_at
// и (в CP4 commands.py) шлёт `close_locks` на железо. Между фото салона
// и фото кузова — клиент уже вышел из машины.
export function GuideStep({ rentalId, onContinue }: StepProps) {
  const t = useTranslations("clientRentFlow");
  const { run, pending, error } = useAckRentGuide(rentalId);

  const onAck = async () => {
    await run();
    onContinue();
  };

  return (
    <div className={styles.wrap}>
      <header>
        <h1 className={styles.title}>{t("guide.title")}</h1>
        <p className={styles.desc}>{t("guide.subtitle")}</p>
      </header>

      <section className={styles.card}>
        <ol className={styles.guideList}>
          <li>{t("guide.steps.1")}</li>
          <li>{t("guide.steps.2")}</li>
          <li>{t("guide.steps.3")}</li>
          <li>{t("guide.steps.4")}</li>
          <li>{t("guide.steps.5")}</li>
        </ol>
        <div className={styles.important}>{t("guide.important")}</div>
        {error && <p className={styles.err}>{error}</p>}
      </section>

      <div className={styles.footer}>
        <button
          type="button"
          className={styles.primary}
          onClick={onAck}
          disabled={pending}
        >
          {pending ? t("guide.acking") : t("guide.ack")}
        </button>
      </div>
    </div>
  );
}
