"use client";

import { useEffect, useState } from "react";
import { Loader2, RotateCw, Wallet } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRentOverviewData } from "@/entities/client/rent/overview";
import {
  TOPUP_BUFFER_MINUTES,
  computeTopup,
} from "@/entities/client/rent/shared/money";
import {
  formatTengeAmount as formatMoney,
  formatTengeSigned,
} from "@/shared/lib/time";
import { useSettleDebt } from "@/features/client/rent/flow/settle/use-settle-debt";
import { StepFooter } from "@/widgets/client/rent/flow";
import type { StepProps } from "../../model/step-registry";
import styles from "./settle-debt-step.module.scss";

export function SettleDebtStep({
  state,
  rentalId,
  progress,
  onContinue,
  onUploadDone,
}: StepProps) {
  const t = useTranslations("clientRentFlow");
  const { topup, refresh } = useSettleDebt(rentalId);
  const { data: overview } = useRentOverviewData(rentalId);
  const [refreshing, setRefreshing] = useState(false);
  const [advancing, setAdvancing] = useState(false);
  const [completeError, setCompleteError] = useState<string | null>(null);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  // Фиксируем UI на settle_debt даже когда сервер уже пересчитал баланс —
  // юзер должен явно тапнуть «К оценке аренды», чтобы уехать на следующий
  // шаг (complete). Иначе после refresh рент-flow сразу подменит контент
  // и юзер потеряется.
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
  const topupAmount = computeTopup(debtAbs, ratePerMinute);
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

  // Переход на следующий шаг (complete) — settle_debt теперь 6-й,
  // не финализирует аренду. Перед снятием lock'а форс-рефетчим state:
  // если бэк по-прежнему считает баланс отрицательным, останемся здесь,
  // покажем hint. Если баланс OK — снимаем lock через `onContinue`,
  // rent-flow сам покажет CompleteStep.
  const onNext = async () => {
    if (hasDebt || advancing) return;
    setAdvancing(true);
    setCompleteError(null);
    try {
      await refresh();
      onContinue();
    } catch (e) {
      console.error("[settle-debt] refresh before advance failed:", e);
      setCompleteError(t("settleDebt.stillNegative"));
    } finally {
      setAdvancing(false);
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

          {/* Развёрнутый расчёт, чтобы юзер видел, что у него в кошельке
              деньги ЕСТЬ, но их не хватает под финальный счёт. Раньше
              показывали только `−shortfall` под лейблом «Баланс», что
              путало (казалось будто сам кошелёк в минусе). */}
          {/* Кошелёк рендерим через `formatTengeSigned`: если списание
              превысило остаток, `wallet_balance` уходит в минус, и юзер
              должен явно видеть «-N ₸», а не клэмпнутый «0 ₸» — иначе
              на экране «Кошелёк 0 / К оплате 0 / Не хватает 843947»,
              что физически необъяснимо. */}
          <div className={styles.rows}>
            <div className={styles.row}>
              <span className={styles.rowLabel}>
                {t("settleDebt.walletRow")}
              </span>
              <span
                className={`${styles.rowValue} ${
                  money.wallet_balance < 0 ? styles.rowValueNegative : ""
                }`}
              >
                {formatTengeSigned(money.wallet_balance)} ₸
              </span>
            </div>
            <div className={styles.row}>
              <span className={styles.rowLabel}>
                {t("settleDebt.dueRow")}
              </span>
              <span className={styles.rowValue}>
                {formatMoney(money.projected_due)} ₸
              </span>
            </div>
          </div>

          <p className={styles.label}>{t("settleDebt.shortfall")}</p>
          <p className={styles.amount}>{formatMoney(debtAbs)} ₸</p>

          <button
            type="button"
            className={styles.topupBtn}
            onClick={() => topup(topupAmount)}
            aria-label={t("settleDebt.ctaWithAmount", {
              amount: formatMoney(topupAmount),
            })}
          >
            <Wallet size={18} aria-hidden />
            <span>
              {t("settleDebt.ctaWithAmount", {
                amount: formatMoney(topupAmount),
              })}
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
              shortfall: formatMoney(debtAbs),
              minutes: String(TOPUP_BUFFER_MINUTES),
              rate: formatMoney(ratePerMinute),
            })}
          </p>
        </div>
      </div>

      <StepFooter
        primaryLabel={
          advancing ? t("settleDebt.nextBusy") : t("settleDebt.nextCta")
        }
        onPrimary={onNext}
        primaryDisabled={hasDebt || advancing}
        primaryLoading={advancing}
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
