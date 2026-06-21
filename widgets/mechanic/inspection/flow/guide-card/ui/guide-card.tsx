"use client";

import { useTranslations } from "next-intl";
import styles from "./guide-card.module.scss";

// Карточка-контент шага `guide.read`. Title/subtitle берёт page-header
// `inspection-flow` (через `stepHeaderKeys("guide.read")`) — здесь
// рендерим только нумерованный список и блок «Важно!». Так же,
// как поступают фото-шаги: чистое тело без дублированного заголовка.
export function GuideCard() {
  const t = useTranslations("mechanicInspectionFlow.guide");
  const stepKeys: ReadonlyArray<"1" | "2" | "3" | "4" | "5"> = [
    "1",
    "2",
    "3",
    "4",
    "5",
  ];

  return (
    <section className={styles.card} aria-label={t("title")}>
      <ol className={styles.steps}>
        {stepKeys.map((key) => (
          <li key={key} className={styles.step}>
            <span className={styles.stepNumber} aria-hidden>
              {key}
            </span>
            <span className={styles.stepText}>{t(`steps.${key}`)}</span>
          </li>
        ))}
      </ol>

      <aside className={styles.important}>
        <span className={styles.importantIcon} aria-hidden>
          !
        </span>
        <div className={styles.importantBody}>
          <span className={styles.importantTitle}>
            {t("important.title")}
          </span>
          <span className={styles.importantText}>{t("important.body")}</span>
        </div>
      </aside>
    </section>
  );
}
