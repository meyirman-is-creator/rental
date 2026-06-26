"use client";

import { useEffect } from "react";
import { Wallet } from "lucide-react";
import { useTranslations } from "next-intl";
import { useSettleDebt } from "@/features/client/rent/flow/settle/use-settle-debt";
import { StepFooter } from "@/widgets/client/rent/flow";
import type { StepProps } from "../../model/step-registry";
import styles from "./settle-debt-step.module.scss";

export function SettleDebtStep({ state, rentalId, progress }: StepProps) {
  const t = useTranslations("clientRentFlow");
  const { topup, refresh } = useSettleDebt(rentalId);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const { money } = state;

  return (
    <div className={styles.wrap} data-scroll-container>
      <div className={styles.body}>
        <div className={styles.card}>
          <div className={styles.icon}>
            <Wallet size={28} aria-hidden />
          </div>
          <h2 className={styles.title}>{t("settleDebt.title")}</h2>
          <p className={styles.desc}>{t("settleDebt.desc")}</p>
          <p className={styles.label}>{t("settleDebt.shortfall")}</p>
          <p className={styles.amount}>{money.shortfall} ₸</p>
        </div>
      </div>

      <StepFooter
        primaryLabel={t("settleDebt.cta")}
        onPrimary={topup}
        progress={progress ?? undefined}
      />
    </div>
  );
}
