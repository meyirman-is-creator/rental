"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, RotateCw, Wallet } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRentOverviewData } from "@/entities/client/rent/overview";
import { useCompleteRent } from "@/features/client/rent/flow/complete/use-complete";
import { useSettleDebt } from "@/features/client/rent/flow/settle/use-settle-debt";
import { StepFooter } from "@/widgets/client/rent/flow";
import type { StepProps } from "../../model/step-registry";
import styles from "./settle-debt-step.module.scss";

const DEBT_BUFFER_MINUTES = 3;
const DEBT_ERROR_MARKER = "negative_balance_at_complete";

export function SettleDebtStep({
  state,
  rentalId,
  progress,
  onUploadDone,
}: StepProps) {
  const t = useTranslations("clientRentFlow");
  const router = useRouter();
  const { topup, refresh } = useSettleDebt(rentalId);
  const { data: overview } = useRentOverviewData(rentalId);
  const { run: complete, pending: completing } = useCompleteRent(rentalId);
  const [refreshing, setRefreshing] = useState(false);
  const [completeError, setCompleteError] = useState<string | null>(null);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  // Фиксируем UI на settle_debt: после refresh с положительным балансом
  // бэк уберёт `settle_debt` из next_step (или обнулит его), и rent-flow
  // увёл бы пользователя на complete/Drive. Нам нужно, чтобы он остался
  // здесь и мог нажать «Завершить аренду» — поэтому lockHere при монтаже.
  useEffect(() => {
    onUploadDone?.();
  }, [onUploadDone]);

  const { money } = state;
  const ratePerMinute = overview?.car.prices?.per_minute ?? 0;
  // Сумма к пополнению = |отрицательный баланс| + 3 минуты запаса.
  // Если бэк уже посчитал shortfall — используем его как floor.
  const debtAbs =
    money.effective_balance < 0
      ? Math.abs(money.effective_balance)
      : Math.max(0, money.shortfall);
  const topupAmount = debtAbs + DEBT_BUFFER_MINUTES * ratePerMinute;
  const hasDebt = money.effective_balance < 0 || money.shortfall > 0;

  const onRefresh = async () => {
    if (refreshing) return;
    setRefreshing(true);
    setCompleteError(null);
    try {
      await refresh();
    } finally {
      setRefreshing(false);
    }
  };

  const onFinish = async () => {
    if (hasDebt || completing) return;
    setCompleteError(null);
    try {
      await complete({});
      router.replace("/client/trips");
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      if (msg.includes(DEBT_ERROR_MARKER)) {
        // На бэке всё ещё долг — обновляем state, пользователь увидит
        // свежий минус и кнопку «Завершить» снова заблокированной.
        await refresh().catch(() => undefined);
        setCompleteError(t("settleDebt.stillNegative"));
      } else {
        setCompleteError(t("settleDebt.completeError"));
      }
    }
  };

  return (
    <div className={styles.wrap} data-scroll-container>
      <div className={styles.body}>
        <div className={styles.card}>
          <div className={styles.icon}>
            <Wallet size={28} aria-hidden />
          </div>
          {/* title/desc теперь рендерятся в page-header (rent-flow),
              рядом с кнопкой «Назад» — не дублируем здесь. */}
          <p className={styles.label}>{t("settleDebt.balance")}</p>
          <p className={styles.amount}>−{debtAbs} ₸</p>

          <button
            type="button"
            className={styles.topupBtn}
            onClick={topup}
            aria-label={t("settleDebt.ctaWithAmount", {
              amount: String(topupAmount),
            })}
          >
            <Wallet size={18} aria-hidden />
            <span>
              {t("settleDebt.ctaWithAmount", { amount: String(topupAmount) })}
            </span>
          </button>

          <button
            type="button"
            className={styles.refreshBtn}
            onClick={() => void onRefresh()}
            disabled={refreshing}
            aria-busy={refreshing || undefined}
          >
            {refreshing ? (
              <Loader2
                size={16}
                strokeWidth={2.5}
                aria-hidden
                className={styles.refreshSpin}
              />
            ) : (
              <RotateCw size={16} strokeWidth={2.2} aria-hidden />
            )}
            <span>
              {refreshing ? t("settleDebt.refreshing") : t("settleDebt.refresh")}
            </span>
          </button>

          <p className={styles.note}>
            {t("settleDebt.note", {
              shortfall: String(debtAbs),
              minutes: String(DEBT_BUFFER_MINUTES),
              rate: String(ratePerMinute),
            })}
          </p>
        </div>
      </div>

      <StepFooter
        primaryLabel={
          completing ? t("settleDebt.finishing") : t("settleDebt.finishCta")
        }
        onPrimary={onFinish}
        primaryDisabled={hasDebt || completing}
        primaryLoading={completing}
        progress={progress ?? undefined}
        hint={
          completeError ? (
            <span className={styles.err}>{completeError}</span>
          ) : null
        }
      />
    </div>
  );
}
