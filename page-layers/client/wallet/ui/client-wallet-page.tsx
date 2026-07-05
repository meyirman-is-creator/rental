"use client";

import React, { useLayoutEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { ArrowLeft } from "lucide-react";
import { useClientAppHeader } from "@/shared/lib/client-app-header";
import { ThemeToggle } from "@/widgets/shared/theme-toggle";
import { launchForteTopup, type PayForteLang } from "@/features/pay/forte";
import {
  useWalletBalance,
  useWalletTransactions,
  type WalletTxKind,
} from "@/entities/client/wallet";
import {
  PromoPanel,
  TopupPanel,
  TxFilterChips,
  groupTransactionsByDay,
} from "@/features/client/wallet";
import { WalletOnlinePaymentPdfModal } from "@/features/client/wallet/shared";
import {
  BalanceHero,
  TransactionsDayGroup,
} from "@/widgets/client/wallet";
import {
  WalletHeroSkeleton,
  WalletHistorySkeleton,
  WalletPromoSkeleton,
  WalletTopupSkeleton,
} from "./client-wallet-skeleton";
import styles from "./client-wallet-page.module.scss";

function pickForteLang(locale: string): PayForteLang {
  if (locale === "kz" || locale === "en") return locale;
  return "ru";
}

export function ClientWalletPage() {
  const router = useRouter();
  const t = useTranslations("clientWallet");
  const tCommon = useTranslations("common");
  const locale = useLocale();
  const { setHeader } = useClientAppHeader();

  const [kind, setKind] = useState<WalletTxKind>("all");
  const [paymentPdfOpen, setPaymentPdfOpen] = useState(false);

  const {
    balance,
    loading: balanceLoading,
    refetch: refetchBalance,
  } = useWalletBalance();
  const {
    transactions,
    counts,
    total,
    loading: txLoading,
    error: txError,
    refetch: refetchTransactions,
  } = useWalletTransactions({ kind, limit: 1000 });

  useLayoutEffect(() => {
    setHeader({
      title: t("title"),
      left: (
        <button
          type="button"
          className={styles.iconBtn}
          onClick={() => router.back()}
          aria-label={t("back")}
        >
          <ArrowLeft size={20} strokeWidth={1.8} aria-hidden />
        </button>
      ),
      right: <ThemeToggle ariaLabel={tCommon("actions.themeToggle")} />,
    });
    return () => setHeader({ title: null, left: null, right: null });
  }, [t, tCommon, setHeader, router]);

  const handleRefreshAll = () => {
    refetchBalance();
    refetchTransactions();
  };

  const groups = groupTransactionsByDay(transactions);
  const showEmpty = !txLoading && groups.length === 0;
  const totalAll = counts.all;

  const showTopSkeleton = balanceLoading && balance === null;
  const showHistorySkeleton =
    txLoading && transactions.length === 0 && !txError;
  const loadingAria = t("loading");

  return (
    <div className={styles.page}>
      <div className={styles.scroll}>
        <section className={`${styles.top} ${styles.rise}`}>
          {showTopSkeleton ? (
            <>
              <WalletHeroSkeleton busyLabel={loadingAria} />
              <WalletTopupSkeleton />
              <WalletPromoSkeleton />
            </>
          ) : (
            <>
              <BalanceHero
                balance={balance?.wallet_balance ?? 0}
                bonus={balance?.bonus_balance ?? 0}
              />
              <TopupPanel
                onTopup={(amount) => {
                  launchForteTopup({
                    amount,
                    returnUrl: "/client/wallet",
                    language: pickForteLang(locale),
                  });
                }}
                onOpenPaymentTerms={() => setPaymentPdfOpen(true)}
              />
              <PromoPanel onApplied={() => handleRefreshAll()} />
            </>
          )}
        </section>

        <section className={`${styles.history} ${styles.rise}`}>
          {showHistorySkeleton ? (
            <WalletHistorySkeleton busyLabel={loadingAria} />
          ) : (
            <>
              <header className={styles.historyHead}>
                <h2 className={styles.historyTitle}>{t("history.title")}</h2>
                <span className={styles.historyCount}>
                  {t("history.count", { n: total || totalAll })}
                </span>
              </header>

              <TxFilterChips value={kind} onChange={setKind} counts={counts} />

              {txError && (
                <div className={styles.error}>
                  <p>{t("error")}</p>
                  <button
                    type="button"
                    className={styles.retryBtn}
                    onClick={refetchTransactions}
                  >
                    {t("retry")}
                  </button>
                </div>
              )}

              {!txError && showEmpty && (
                <div className={styles.empty}>
                  <div className={styles.emptyTitle}>{t("empty.title")}</div>
                  <div className={styles.emptyHint}>{t("empty.hint")}</div>
                </div>
              )}

              {groups.map((group) => (
                <TransactionsDayGroup key={group.key} group={group} />
              ))}
            </>
          )}
        </section>
      </div>

      <WalletOnlinePaymentPdfModal
        open={paymentPdfOpen}
        onClose={() => setPaymentPdfOpen(false)}
      />
    </div>
  );
}
