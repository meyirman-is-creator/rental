"use client";

import { useState } from "react";
import { ThumbsDown, ThumbsUp } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useCompleteRent } from "@/features/client/rent/flow/complete/use-complete";
import { StepFooter } from "@/widgets/client/rent/flow";
import type { StepProps } from "../../model/step-registry";
import styles from "./complete-step.module.scss";

export function CompleteStep({ state, rentalId, progress }: StepProps) {
  const t = useTranslations("clientRentFlow");
  const router = useRouter();
  const { run, pending, error } = useCompleteRent(rentalId);
  const [rating, setRating] = useState<number | null>(null);
  const [comment, setComment] = useState("");

  const onSubmit = async () => {
    if (rating == null) return;
    await run({ rating, comment: comment.trim() || undefined });
    router.replace("/client/trips");
  };

  return (
    <div className={styles.wrap} data-scroll-container>
      <div className={styles.body}>
        <h2 className={styles.title}>{t("complete.title")}</h2>
        <p className={styles.desc}>{t("complete.desc")}</p>

        {!state.is_owner && state.money.final_total > 0 ? (
          <section className={styles.totalCard}>
            <p className={styles.totalLabel}>{t("complete.totalLabel")}</p>
            <p className={styles.totalValue}>
              {state.money.final_total} ₸
            </p>
          </section>
        ) : null}

        <div className={styles.ratingLabel}>
          <span>{t("complete.ratingLabel")}</span>
          <span className={styles.required} aria-hidden>
            *
          </span>
        </div>
        <div className={styles.rating}>
          <button
            type="button"
            className={`${styles.thumbBtn} ${styles.thumbBtnLike} ${rating === 5 ? styles.thumbBtnActive : ""}`}
            onClick={() => setRating(5)}
            aria-pressed={rating === 5}
            aria-label={t("complete.like")}
          >
            <ThumbsUp size={22} strokeWidth={2.2} aria-hidden />
            <span>{t("complete.like")}</span>
          </button>
          <button
            type="button"
            className={`${styles.thumbBtn} ${styles.thumbBtnDislike} ${rating === 1 ? styles.thumbBtnActive : ""}`}
            onClick={() => setRating(1)}
            aria-pressed={rating === 1}
            aria-label={t("complete.dislike")}
          >
            <ThumbsDown size={22} strokeWidth={2.2} aria-hidden />
            <span>{t("complete.dislike")}</span>
          </button>
        </div>

        <label className={styles.field}>
          <span className={styles.fieldLabel}>{t("complete.commentLabel")}</span>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            maxLength={255}
            rows={3}
          />
        </label>
      </div>

      <StepFooter
        primaryLabel={pending ? t("complete.submitting") : t("complete.submit")}
        onPrimary={onSubmit}
        primaryDisabled={rating == null}
        primaryLoading={pending}
        progress={progress ?? undefined}
        hint={error ? <span className={styles.err}>{error}</span> : null}
      />
    </div>
  );
}
