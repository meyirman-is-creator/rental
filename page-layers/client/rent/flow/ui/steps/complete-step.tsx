"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useCompleteRent } from "@/features/client/rent/flow/complete/use-complete";
import type { StepProps } from "../../model/step-registry";
import styles from "./step.module.scss";

// Финальный шаг: рейтинг + комментарий → POST /complete. Деньги
// уже зафиксированы на 7_2; здесь только оценка опыта.
export function CompleteStep({ state, rentalId }: StepProps) {
  const t = useTranslations("clientRentFlow");
  const router = useRouter();
  const { run, pending, error } = useCompleteRent(rentalId);
  const [rating, setRating] = useState<number | null>(null);
  const [comment, setComment] = useState("");

  const onSubmit = async () => {
    await run({
      rating: rating ?? undefined,
      comment: comment.trim() || undefined,
    });
    router.replace("/client/trips");
  };

  return (
    <div className={styles.wrap}>
      <header>
        <h1 className={styles.title}>{t("complete.title")}</h1>
        <p className={styles.desc}>{t("complete.desc")}</p>
      </header>

      {!state.is_owner && state.money.final_total > 0 && (
        <section className={styles.card}>
          <p className={styles.muted}>{t("complete.totalLabel")}</p>
          <p className={styles.bigValue}>
            {state.money.final_total.toLocaleString()} ₸
          </p>
        </section>
      )}

      <section className={styles.card}>
        <p className={styles.muted}>{t("complete.ratingLabel")}</p>
        <div className={styles.ratingRow}>
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              className={styles.ratingBtn}
              aria-pressed={rating === n}
              onClick={() => setRating(n)}
            >
              {n}
            </button>
          ))}
        </div>
      </section>

      <section className={styles.card}>
        <p className={styles.muted}>{t("complete.commentLabel")}</p>
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          rows={3}
          maxLength={255}
          style={{
            width: "100%",
            background: "transparent",
            color: "inherit",
            border: "1px solid var(--color-border, #23272d)",
            borderRadius: 12,
            padding: 12,
            fontSize: 15,
            resize: "vertical",
            fontFamily: "inherit",
          }}
        />
        {error && <p className={styles.err}>{error}</p>}
      </section>

      <div className={styles.footer}>
        <button
          type="button"
          className={styles.primary}
          onClick={onSubmit}
          disabled={pending}
        >
          {pending ? t("complete.submitting") : t("complete.submit")}
        </button>
      </div>
    </div>
  );
}
