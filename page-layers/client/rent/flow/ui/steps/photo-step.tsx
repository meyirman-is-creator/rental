"use client";

import { useTranslations } from "next-intl";
import type { PhotoCategory, PhotoPhase } from "@/entities/client/rent/flow";
import type { StepProps } from "../../model/step-registry";
import styles from "./step.module.scss";

interface Props extends StepProps {
  phase: PhotoPhase;
  category: PhotoCategory;
}

// Заглушка фото-шага. Полная реализация (камера, slot-валидация,
// PATCH /photos, MyPhotos drawer) — отдельным чекпойнтом после того,
// как на бэке появится multipart upload-эндпоинт. Сейчас компонент
// показывает счётчик have/need из state.checklist и позволяет перейти
// дальше только если ok=true (то есть если фото уже залиты как-то иначе,
// например через старый клиент v1 на этой же аренде).
export function PhotoStep({
  phase,
  category,
  state,
  onContinue,
}: Props) {
  const t = useTranslations("clientRentFlow");
  const key =
    category === "selfie"
      ? phase === "before"
        ? "before_selfie"
        : "after_selfie"
      : `${phase}_${category}`;
  const entry = (state.checklist as unknown as Record<string, unknown>)[
    key
  ] as { have: number; need: number; ok: boolean } | undefined;

  const have = entry?.have ?? 0;
  const need = entry?.need ?? 0;
  const ok = entry?.ok ?? false;

  return (
    <div className={styles.wrap}>
      <header>
        <h1 className={styles.title}>
          {t(`photo.${phase}.${category}.title`)}
        </h1>
        <p className={styles.desc}>
          {t(`photo.${phase}.${category}.desc`)}
        </p>
      </header>

      <section className={styles.placeholder}>
        <p>{t("photo.placeholder")}</p>
        <p className={styles.bigValue}>
          {have} / {need}
        </p>
      </section>

      <div className={styles.footer}>
        <button
          type="button"
          className={styles.primary}
          onClick={onContinue}
          disabled={!ok}
        >
          {t("photo.next")}
        </button>
      </div>
    </div>
  );
}
