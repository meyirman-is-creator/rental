"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import type { StepProps } from "../../model/step-registry";
import styles from "./contract-step.module.scss";

export function DoneStep({ state }: StepProps) {
  const t = useTranslations("clientRentFlow");
  const router = useRouter();

  useEffect(() => {
    const target =
      state.status === "COMPLETED" ? "/client/trips" : "/client/vehicles";
    const id = window.setTimeout(() => router.replace(target), 1500);
    return () => window.clearTimeout(id);
  }, [state.status, router]);

  return (
    <div className={styles.wrap} data-scroll-container>
      <div className={styles.body}>
        <div className={styles.docCard}>
          <h2 className={styles.title}>{t("done.title")}</h2>
          <p className={styles.desc}>{t("done.desc")}</p>
        </div>
      </div>
    </div>
  );
}
