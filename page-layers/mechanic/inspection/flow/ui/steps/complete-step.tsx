"use client";

import { useState } from "react";
import { AlertTriangle, Star } from "lucide-react";
import { useTranslations } from "next-intl";
import type { InspectionState } from "@/entities/mechanic/inspection/flow";
import { useCompleteInspection } from "@/features/mechanic/inspection/flow/complete/hooks/use-complete-inspection";
import { useTelemetryWarning } from "@/features/mechanic/inspection/flow/complete/hooks/use-telemetry-warning";
import {
  StepFooter,
  type StepFooterProgress,
} from "@/widgets/mechanic/inspection/flow/step-footer/ui/step-footer";
import styles from "./complete-step.module.scss";

interface Props {
  state: InspectionState;
  progress: StepFooterProgress | null;
}

export function CompleteStep({ state, progress }: Props) {
  const t = useTranslations("mechanicInspectionFlow.complete");
  const [rating, setRating] = useState<number>(5);
  const [comment, setComment] = useState<string>("");
  const { complete, pending, error } = useCompleteInspection(state.rental_id);
  const telemetry = useTelemetryWarning(state.rental_id, true);

  const telemetryWarn =
    telemetry.data && telemetry.data.available && !telemetry.data.ok;

  return (
    <div className={styles.wrap}>
      <div className={styles.body}>
        <h2 className={styles.title}>{t("title")}</h2>
        <p className={styles.desc}>{t("desc")}</p>

        {telemetryWarn ? (
          <div className={styles.warn}>
            <AlertTriangle size={18} aria-hidden />
            <div>
              <strong>{t("warn")}</strong>
              <ul>
                {(telemetry.data?.errors ?? []).map((e) => (
                  <li key={e}>{e}</li>
                ))}
              </ul>
            </div>
          </div>
        ) : null}

        <div className={styles.rating}>
          {[1, 2, 3, 4, 5].map((v) => (
            <button
              key={v}
              type="button"
              className={`${styles.star} ${v <= rating ? styles.starOn : ""}`}
              onClick={() => setRating(v)}
              aria-label={t("ratingAriaLabel", { value: v })}
            >
              <Star size={28} aria-hidden />
            </button>
          ))}
        </div>

        <label className={styles.field}>
          <span className={styles.fieldLabel}>{t("commentLabel")}</span>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            maxLength={255}
            rows={3}
            placeholder={t("commentPlaceholder")}
          />
        </label>
      </div>

      <StepFooter
        primaryLabel={t("primary")}
        onPrimary={() =>
          void complete({ rating, comment: comment.trim() || undefined })
        }
        primaryLoading={pending}
        progress={progress ?? undefined}
        hint={error ? <span className={styles.err}>{error}</span> : null}
      />
    </div>
  );
}
