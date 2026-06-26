"use client";

import { useState } from "react";
import { useDispatch } from "react-redux";
import { ThumbsDown, ThumbsUp } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { getRentState, setRentState } from "@/entities/client/rent/flow";
import { useCompleteRent } from "@/features/client/rent/flow/complete/use-complete";
import { StepFooter } from "@/widgets/client/rent/flow";
import type { StepProps } from "../../model/step-registry";
import styles from "./complete-step.module.scss";

const DEBT_ERROR_MARKER = "negative_balance_at_complete";

export function CompleteStep({ state, rentalId, progress }: StepProps) {
  const t = useTranslations("clientRentFlow");
  const router = useRouter();
  const dispatch = useDispatch();
  const { run, pending, error } = useCompleteRent(rentalId);
  const [rating, setRating] = useState<number | null>(null);
  const [comment, setComment] = useState("");
  const [debtRedirect, setDebtRedirect] = useState(false);

  const onSubmit = async () => {
    if (rating == null) return;
    try {
      await run({ rating, comment: comment.trim() || undefined });
      router.replace("/client/trips");
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      if (msg.includes(DEBT_ERROR_MARKER)) {
        // Бэк отказал из-за долга: подтягиваем свежий state — он уже
        // отдаст next_step = settle_debt, rent-flow перейдёт сам.
        setDebtRedirect(true);
        try {
          const fresh = await getRentState(rentalId);
          dispatch(setRentState({ rentalId, data: fresh }));
        } catch {
          /* swallow — pull-to-refresh всё равно поднимет state */
        }
      }
      // прочие ошибки уже выставлены в `error` хуком
    }
  };

  const hintNode = debtRedirect ? (
    <span className={styles.err}>{t("complete.debtRedirect")}</span>
  ) : error ? (
    <span className={styles.err}>{t("complete.genericError")}</span>
  ) : null;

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
        hint={hintNode}
      />
    </div>
  );
}
