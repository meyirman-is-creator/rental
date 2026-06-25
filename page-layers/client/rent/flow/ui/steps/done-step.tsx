"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import type { StepProps } from "../../model/step-registry";
import styles from "./step.module.scss";

// Финальный безопасный экран: показывается, когда next_step=null и
// статус не RESERVED/IN_USE. В обычном потоке мы сюда не приходим —
// контейнер редиректит раньше. Но если редирект не отработал,
// показываем заглушку и сами уезжаем.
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
    <div className={styles.wrap}>
      <header>
        <h1 className={styles.title}>{t("done.title")}</h1>
        <p className={styles.desc}>{t("done.desc")}</p>
      </header>
    </div>
  );
}
