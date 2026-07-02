"use client";

import { useState } from "react";
import { useDispatch } from "react-redux";
import { Star } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { getRentState, setRentState } from "@/entities/client/rent/flow";
import { useCompleteRent } from "@/features/client/rent/flow/complete/use-complete";
import { useSendRentCommand } from "@/features/client/rent/flow/command/hooks/use-send-rent-command";
import { useRentTelemetry } from "@/features/client/rent/drive/telemetry/hooks/use-rent-telemetry";
import { VehicleStateCard } from "@/widgets/client/rent/drive/vehicle-state";
import { LockStatusBar } from "@/widgets/client/rent/flow/lock-status-bar";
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

  // Симметрично шагу фото кузова: показываем реальное состояние замков
  // и даём ручной slide-to-confirm на close_locks. Клиент мог открыть
  // машину в паузе между актом возврата и оценкой — тогда без ручного
  // close_locks машина осталась бы разблокированной после /complete.
  const telemetry = useRentTelemetry(rentalId);
  const cmd = useSendRentCommand(rentalId);
  const closeLocksPending = cmd.pending === "close_locks";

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

        <LockStatusBar
          data={telemetry.data}
          pending={closeLocksPending}
          onClose={() => void cmd.send("close_locks")}
        />
        <VehicleStateCard
          data={telemetry.data}
          pending={telemetry.pending}
          onRefresh={() => void telemetry.refresh()}
        />

        <div className={styles.ratingLabel}>
          <span>{t("complete.ratingLabel")}</span>
          <span className={styles.required} aria-hidden>
            *
          </span>
        </div>
        <div
          className={styles.stars}
          role="radiogroup"
          aria-label={t("complete.ratingLabel")}
        >
          {[1, 2, 3, 4, 5].map((n) => {
            const filled = rating != null && n <= rating;
            return (
              <button
                key={n}
                type="button"
                role="radio"
                aria-checked={rating === n}
                aria-label={t("complete.starAria", { n })}
                className={`${styles.starBtn} ${filled ? styles.starOn : ""}`}
                onClick={() => setRating(n)}
              >
                <Star
                  size={34}
                  strokeWidth={1.8}
                  fill={filled ? "currentColor" : "none"}
                  aria-hidden
                />
              </button>
            );
          })}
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
