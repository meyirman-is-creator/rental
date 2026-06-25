"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { useSettleDebt } from "@/features/client/rent/flow/settle/use-settle-debt";
import type { StepProps } from "../../model/step-registry";
import styles from "./step.module.scss";

// Шаг «Погасить долг». Появляется ТОЛЬКО при finalized_at IS NOT NULL
// && effective_balance < 0. У owner этот шаг сервер не отдаёт никогда.
//
// Когда пользователь возвращается с wallet — на mount этого экрана
// делаем refresh state. Если баланс ≥ 0 — бэк отдаст next_step=complete
// и контейнер автоматически перерисует следующий шаг.
export function SettleDebtStep({ state, rentalId }: StepProps) {
  const t = useTranslations("clientRentFlow");
  const { topup, refresh } = useSettleDebt(rentalId);

  // Refresh на mount: пользователь мог вернуться с wallet после пополнения,
  // а кэш state ещё старый.
  useEffect(() => {
    void refresh();
  }, [refresh]);

  const { money } = state;

  return (
    <div className={styles.wrap}>
      <header>
        <h1 className={styles.title}>{t("settleDebt.title")}</h1>
        <p className={styles.desc}>{t("settleDebt.desc")}</p>
      </header>

      <section className={styles.card}>
        <p className={styles.muted}>{t("settleDebt.shortfall")}</p>
        <p className={styles.bigValue}>
          {money.shortfall.toLocaleString()} ₸
        </p>
      </section>

      <div className={styles.footer}>
        <button type="button" className={styles.primary} onClick={topup}>
          {t("settleDebt.cta")}
        </button>
      </div>
    </div>
  );
}
