"use client";

import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
} from "react";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { ArrowLeft } from "lucide-react";
import { useClientAppHeader } from "@/shared/lib/client-app-header";
import { ThemeToggle } from "@/widgets/shared/theme-toggle";
import {
  useReferralMe,
  useReferrals,
} from "@/entities/client/referral";
import {
  CodeCard,
  RulesCard,
  StatsRow,
  ReferralRow,
  ReferralEmptyState,
} from "@/widgets/client/referral";
import { ClientReferralSkeleton } from "./client-referral-skeleton";
import styles from "./client-referral-page.module.scss";

const INTL_LOCALE: Record<string, string> = {
  ru: "ru-RU",
  en: "en-US",
  kz: "kk-KZ",
  zh: "zh-CN",
};

function useIntlLocale(): string {
  const locale = useLocale();
  return INTL_LOCALE[locale] ?? "ru-RU";
}

export function ClientReferralPage() {
  const router = useRouter();
  const t = useTranslations("clientReferral");
  const tCommon = useTranslations("common");
  const { setHeader } = useClientAppHeader();
  const intlLocale = useIntlLocale();

  const meQuery = useReferralMe();
  const listQuery = useReferrals({ pageSize: 20 });

  useLayoutEffect(() => {
    setHeader({
      title: t("title"),
      left: (
        <button
          type="button"
          className={styles.headerBackBtn}
          onClick={() => router.back()}
          aria-label={tCommon("actions.back")}
        >
          <ArrowLeft size={20} strokeWidth={1.8} aria-hidden />
        </button>
      ),
      right: <ThemeToggle ariaLabel={tCommon("actions.themeToggle")} />,
    });
    return () => setHeader({ title: null, left: null, right: null });
  }, [t, tCommon, setHeader, router]);

  const formatAmount = useCallback(
    (value: number): string =>
      new Intl.NumberFormat(intlLocale, { useGrouping: true }).format(
        Math.max(0, Math.round(value)),
      ),
    [intlLocale],
  );

  const formatDate = useCallback(
    (iso: string): string => {
      const date = new Date(iso);
      if (Number.isNaN(date.getTime())) return iso;
      return new Intl.DateTimeFormat(intlLocale, {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }).format(date);
    },
    [intlLocale],
  );

  const refetchAll = useCallback(() => {
    meQuery.refetch();
    listQuery.refetch();
  }, [meQuery, listQuery]);

  const sentinelRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || !listQuery.hasMore) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) listQuery.loadMore();
      },
      { rootMargin: "240px 0px" },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [listQuery.hasMore, listQuery.loadMore, listQuery]);

  // Освежаем данные, когда вкладка снова становится видимой —
  // бонус за аренду приглашённого начисляется на бэке без сигнала фронту.
  useEffect(() => {
    const onVisible = () => {
      if (typeof document !== "undefined" && !document.hidden) refetchAll();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [refetchAll]);

  const isInitialLoading =
    meQuery.loading && !meQuery.data && !meQuery.error;
  const me = meQuery.data;

  const listInitialLoading =
    listQuery.loading && listQuery.items.length === 0;

  const showListEmpty =
    !listQuery.loading &&
    !listQuery.error &&
    listQuery.items.length === 0;

  const headerError = meQuery.error;

  const dataLoaded = !isInitialLoading && me != null;

  const stats = useMemo(() => me?.stats, [me]);

  return (
    <div className={styles.container}>
      <div className={styles.scroll}>
        {isInitialLoading ? (
          <ClientReferralSkeleton busyLabel={t("title")} />
        ) : null}

        {!isInitialLoading && headerError ? (
          <div className={styles.state}>
            <p className={styles.stateTitle}>{t("errorTitle")}</p>
            <p className={styles.stateText}>{headerError}</p>
            <button
              type="button"
              className={styles.retryBtn}
              onClick={refetchAll}
            >
              {t("retry")}
            </button>
          </div>
        ) : null}

        {dataLoaded && me ? (
          <div className={styles.stack}>
            <CodeCard
              code={me.code}
              shareUrl={me.share.url}
              shareText={me.share.text}
            />

            {stats ? (
              <StatsRow
                totalReferred={stats.totalReferred}
                activeReferred={stats.activeReferred}
                totalReferrerBonusAmount={stats.totalReferrerBonusAmount}
                formatAmount={formatAmount}
              />
            ) : null}

            <RulesCard
              code={me.code}
              welcomeBonusAmount={me.rules.welcomeBonusAmount}
              welcomeBonusTtlDays={me.rules.welcomeBonusTtlDays}
            />

            <section className={styles.listSection}>
              <header className={styles.listHeader}>
                <h2 className={styles.listTitle}>{t("list.title")}</h2>
                {listQuery.total > 0 ? (
                  <span className={styles.listCount}>
                    {listQuery.total}
                  </span>
                ) : null}
              </header>

              {listQuery.error ? (
                <div className={styles.state}>
                  <p className={styles.stateText}>{listQuery.error}</p>
                  <button
                    type="button"
                    className={styles.retryBtn}
                    onClick={listQuery.refetch}
                  >
                    {t("retry")}
                  </button>
                </div>
              ) : null}

              {listInitialLoading ? (
                <div className={styles.listSkeleton}>
                  <div className={styles.skeletonRow} />
                  <div className={styles.skeletonRow} />
                  <div className={styles.skeletonRow} />
                </div>
              ) : null}

              {showListEmpty ? <ReferralEmptyState /> : null}

              {listQuery.items.length > 0 ? (
                <div className={styles.list}>
                  {listQuery.items.map((item) => (
                    <ReferralRow
                      key={`${item.refereePhoneMasked ?? "phone"}-${item.boundAt}`}
                      item={item}
                      formatDate={formatDate}
                      formatAmount={formatAmount}
                    />
                  ))}
                </div>
              ) : null}

              {listQuery.hasMore ? (
                <div ref={sentinelRef} className={styles.sentinel}>
                  {listQuery.loadingMore ? (
                    <span className={styles.loadingMore}>
                      {t("loadingMore")}
                    </span>
                  ) : null}
                </div>
              ) : null}
            </section>
          </div>
        ) : null}
      </div>
    </div>
  );
}
