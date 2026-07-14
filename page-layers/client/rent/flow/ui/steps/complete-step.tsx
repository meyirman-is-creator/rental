"use client";

import { useState } from "react";
import { useDispatch } from "react-redux";
import { Car, MessageSquare, Smartphone, Star } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  getRentState,
  parseRentError,
  setRentState,
} from "@/entities/client/rent/flow";
import { useCompleteRent } from "@/features/client/rent/flow/complete/use-complete";
import { useSendRentCommand } from "@/features/client/rent/flow/command/hooks/use-send-rent-command";
import { useTrackClientCommand } from "@/widgets/client/rent/shared/command-overlay";
import { useRentTelemetry } from "@/features/client/rent/drive/telemetry/hooks/use-rent-telemetry";
import { useSubmitAppFeedback } from "@/features/client/rent/drive/app-feedback";
import { VehicleStateCard } from "@/widgets/client/rent/drive/vehicle-state";
import { LockStatusBar } from "@/widgets/client/rent/flow/lock-status-bar";
import { StepFooter } from "@/widgets/client/rent/flow";
import type { StepProps } from "../../model/step-registry";
import styles from "./complete-step.module.scss";

export function CompleteStep({ state, rentalId, progress }: StepProps) {
  const t = useTranslations("clientRentFlow");
  const router = useRouter();
  const dispatch = useDispatch();
  const { run, pending, error } = useCompleteRent(rentalId);
  const submitAppFeedback = useSubmitAppFeedback();

  // Trip: rating + comment — оба обязательны.
  const [tripRating, setTripRating] = useState<number | null>(null);
  const [tripComment, setTripComment] = useState("");

  // App: rating обязателен, comment опционален.
  const [appRating, setAppRating] = useState<number | null>(null);
  const [appComment, setAppComment] = useState("");

  const [debtRedirect, setDebtRedirect] = useState(false);
  // trip прошёл, но app-фидбек упал — редиректим и показываем soft-toast.
  const [appSaveFailed, setAppSaveFailed] = useState(false);

  // Симметрично шагу фото кузова: показываем реальное состояние замков
  // и даём ручной slide-to-confirm на close_locks. Клиент мог открыть
  // машину в паузе между актом возврата и оценкой — тогда без ручного
  // close_locks машина осталась бы разблокированной после /complete.
  const telemetry = useRentTelemetry(rentalId);
  const cmd = useSendRentCommand(rentalId);
  useTrackClientCommand(cmd.pending, cmd.error);
  const closeLocksPending = cmd.pending === "close_locks";

  const trimmedTripComment = tripComment.trim();
  const tripCommentValid = trimmedTripComment.length > 0;
  const appCommentFilled = appComment.trim().length > 0;
  const canSubmit =
    tripRating != null && tripCommentValid && appRating != null;

  // Готовые фразы под каждым textarea. Тап — дописывает фразу в конец
  // текущего значения через ", ". Дубли не добавляем (проверяем по
  // точному включению — простая эвристика, для короткого списка ок).
  const TRIP_CHIPS = [
    t("complete.tripChips.allGood"),
    t("complete.tripChips.cleanCar"),
    t("complete.tripChips.fuelOk"),
    t("complete.tripChips.smallIssue"),
  ];
  const APP_CHIPS = [
    t("complete.appChips.convenient"),
    t("complete.appChips.fast"),
    t("complete.appChips.hasBugs"),
    t("complete.appChips.missingFeature"),
  ];

  const appendChip =
    (current: string, setter: (v: string) => void, maxLen: number) =>
    (chip: string) => {
      if (current.includes(chip)) return;
      const base = current.trim();
      const sep = base.length > 0 ? ", " : "";
      const next = `${base}${sep}${chip}`;
      setter(next.length <= maxLen ? next : next.slice(0, maxLen));
    };
  const addTripChip = appendChip(tripComment, setTripComment, 255);
  const addAppChip = appendChip(appComment, setAppComment, 2000);

  const onSubmit = async () => {
    if (!canSubmit || tripRating == null || appRating == null) return;
    setAppSaveFailed(false);

    // Trip и app летят параллельно через Promise.allSettled — оба
    // независимых. Если trip упал, аренда не завершена — редиректа нет
    // и ошибка показана в hint. Если trip ok, а app упал — редиректим,
    // но с soft-warning'ом «не удалось сохранить отзыв о приложении».
    const [tripResult, appResult] = await Promise.allSettled([
      run({ rating: tripRating, comment: trimmedTripComment }),
      submitAppFeedback.run({
        rating: appRating,
        comment: appComment,
        rentalId,
      }),
    ]);

    if (tripResult.status === "rejected") {
      const parsed = parseRentError(tripResult.reason);
      if (parsed.code === "negative_balance_at_complete") {
        // Блокируем «Завершить» сразу, чтобы юзер не спамил 409 в цикле.
        setDebtRedirect(true);
        // Форс-рефетч state — бэк ДОЛЖЕН вернуть next_step="settle_debt"
        // (см. pipeline.compute_next_step + единый порог COMPLETION_MIN_MINUTES).
        // rent-flow сам переключит рендер на SettleDebtStep, локальный
        // state этого шага при этом теряется — ок, пользователь
        // возвращается на форму оценки после погашения долга.
        try {
          const fresh = await getRentState(rentalId);
          dispatch(setRentState({ rentalId, data: fresh }));
        } catch (fetchErr) {
          // Не проглатываем: без свежего state рендер зависнет на этом
          // шаге. Показываем понятную ошибку и оставляем кнопку залочённой.
          console.error(
            "[complete-step] failed to refetch state after debt 409:",
            fetchErr,
          );
        }
      }
      // прочие ошибки уже выставлены в `error` хуком useCompleteRent
      return;
    }

    // trip успешен — считаем аренду завершённой. App-статус влияет
    // только на soft-toast.
    if (appResult.status === "rejected" || appResult.value === false) {
      setAppSaveFailed(true);
    }

    router.replace("/client/trips");
  };

  const hintNode = debtRedirect ? (
    <span className={styles.err}>{t("complete.debtRedirect")}</span>
  ) : error ? (
    <span className={styles.err}>{t("complete.genericError")}</span>
  ) : appSaveFailed ? (
    <span className={styles.hint}>{t("complete.appSaveError")}</span>
  ) : null;

  const isBusy = pending || submitAppFeedback.pending;

  return (
    <div className={styles.wrap} data-scroll-container>
      <div className={styles.body}>
        {/* title/desc теперь рендерятся в page-header (rent-flow),
            рядом с кнопкой «Назад» — не дублируем здесь. */}

        {/* ── Блок 1: оценка поездки (rating + обязательный comment) ── */}
        <div className={styles.ratingLabel}>
          <span className={styles.ratingIcon} aria-hidden>
            <Car size={18} strokeWidth={2.2} />
          </span>
          <span className={styles.ratingText}>
            {t("complete.ratingLabel")}{" "}
            <span
              className={
                tripRating != null ? styles.thanksTag : styles.mandatoryTag
              }
            >
              {tripRating != null
                ? t("complete.thanksRating")
                : t("complete.mandatory")}
            </span>
          </span>
        </div>
        <div
          className={styles.stars}
          role="radiogroup"
          aria-label={t("complete.ratingLabel")}
        >
          {[1, 2, 3, 4, 5].map((n) => {
            const filled = tripRating != null && n <= tripRating;
            return (
              <button
                key={n}
                type="button"
                role="radio"
                aria-checked={tripRating === n}
                aria-label={t("complete.starAria", { n })}
                className={`${styles.starBtn} ${filled ? styles.starOn : ""}`}
                onClick={() => setTripRating(n)}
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
          <span className={styles.fieldLabel}>
            <span className={styles.fieldIcon} aria-hidden>
              <MessageSquare size={16} strokeWidth={2.2} />
            </span>
            <span className={styles.fieldText}>
              {t("complete.commentLabel")}{" "}
              <span
                className={
                  tripCommentValid ? styles.thanksTag : styles.mandatoryTag
                }
              >
                {tripCommentValid
                  ? t("complete.thanksComment")
                  : t("complete.mandatory")}
              </span>
            </span>
          </span>
          <textarea
            value={tripComment}
            onChange={(e) => setTripComment(e.target.value)}
            maxLength={255}
            rows={6}
            placeholder={t("complete.commentPlaceholder")}
            required
          />
          <div className={styles.chips} role="group">
            {TRIP_CHIPS.map((chip) => {
              const used = tripComment.includes(chip);
              return (
                <button
                  key={chip}
                  type="button"
                  className={`${styles.chip} ${used ? styles.chipUsed : ""}`}
                  onClick={() => addTripChip(chip)}
                  disabled={used}
                >
                  {chip}
                </button>
              );
            })}
          </div>
        </label>

        {/* ── Блок 2: оценка приложения (rating обязателен, comment — нет) ── */}
        <div className={styles.ratingLabel}>
          <span className={styles.ratingIcon} aria-hidden>
            <Smartphone size={18} strokeWidth={2.2} />
          </span>
          <span className={styles.ratingText}>
            {t("complete.appRatingLabel")}{" "}
            <span
              className={
                appRating != null ? styles.thanksTag : styles.mandatoryTag
              }
            >
              {appRating != null
                ? t("complete.thanksRating")
                : t("complete.mandatory")}
            </span>
          </span>
        </div>
        <div
          className={styles.stars}
          role="radiogroup"
          aria-label={t("complete.appRatingLabel")}
        >
          {[1, 2, 3, 4, 5].map((n) => {
            const filled = appRating != null && n <= appRating;
            return (
              <button
                key={n}
                type="button"
                role="radio"
                aria-checked={appRating === n}
                aria-label={t("complete.starAria", { n })}
                className={`${styles.starBtn} ${filled ? styles.starOn : ""}`}
                onClick={() => setAppRating(n)}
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
          <span className={styles.fieldLabelOptional}>
            <span className={styles.fieldIcon} aria-hidden>
              <MessageSquare size={16} strokeWidth={2.2} />
            </span>
            <span className={styles.fieldText}>
              {t("complete.appCommentLabel")}{" "}
              <span
                className={
                  appCommentFilled ? styles.thanksTag : styles.optionalTag
                }
              >
                {appCommentFilled
                  ? t("complete.thanksComment")
                  : t("complete.optional")}
              </span>
            </span>
          </span>
          <textarea
            value={appComment}
            onChange={(e) => setAppComment(e.target.value)}
            maxLength={2000}
            rows={4}
            placeholder={t("complete.appCommentPlaceholder")}
          />
          <div className={styles.chips} role="group">
            {APP_CHIPS.map((chip) => {
              const used = appComment.includes(chip);
              return (
                <button
                  key={chip}
                  type="button"
                  className={`${styles.chip} ${used ? styles.chipUsed : ""}`}
                  onClick={() => addAppChip(chip)}
                  disabled={used}
                >
                  {chip}
                </button>
              );
            })}
          </div>
        </label>

        {/* Состояние машины и slide-to-confirm на close_locks вынесены
            в конец экрана — сначала клиент оценивает поездку и оставляет
            комментарий, только потом смотрит realtime-статус и (при
            необходимости) вручную закрывает замки перед финалом. */}
        <LockStatusBar
          data={telemetry.data}
          pending={closeLocksPending}
          onClose={() => void cmd.send("close_locks")}
        />
        <VehicleStateCard
          data={telemetry.data}
          pending={telemetry.pending}
          onRefresh={() => void telemetry.hardRefresh()}
        />
      </div>

      <StepFooter
        primaryLabel={isBusy ? t("complete.submitting") : t("complete.submit")}
        onPrimary={onSubmit}
        // debtRedirect блокирует повторный тап после 409 — свежий state
        // уже дёргается, rent-flow вот-вот перерендерит SettleDebtStep.
        primaryDisabled={!canSubmit || debtRedirect}
        primaryLoading={isBusy}
        progress={progress ?? undefined}
        hint={hintNode}
      />
    </div>
  );
}
