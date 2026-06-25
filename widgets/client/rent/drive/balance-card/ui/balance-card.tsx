"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import type { RentalMoney } from "@/entities/client/rent/flow";
import styles from "./balance-card.module.scss";

interface Props {
  money: RentalMoney;
}

// Кошелёк + бонус + эффективный баланс. При шорт-фолле — кнопка-ссылка
// «Пополнить», ведущая на /client/wallet.
export function BalanceCard({ money }: Props) {
  const t = useTranslations("clientRentDrive");
  const danger = money.effective_balance < 0;

  return (
    <section className={`${styles.card} ${danger ? styles.cardDanger : ""}`}>
      <h2 className={styles.title}>{t("balance.title")}</h2>
      <div className={styles.row}>
        <span>{t("balance.wallet")}</span>
        <strong>{money.wallet_balance.toLocaleString()} ₸</strong>
      </div>
      <div className={styles.row}>
        <span>{t("balance.bonus")}</span>
        <strong>{money.bonus_balance.toLocaleString()} ₸</strong>
      </div>
      <div className={`${styles.totalRow} ${danger ? styles.danger : ""}`}>
        <span>{t("balance.effective")}</span>
        <strong>{money.effective_balance.toLocaleString()} ₸</strong>
      </div>
      {danger && money.shortfall > 0 && (
        <Link href="/client/wallet" className={styles.cta}>
          {t("balance.topup")} ({money.shortfall.toLocaleString()} ₸)
        </Link>
      )}
    </section>
  );
}
