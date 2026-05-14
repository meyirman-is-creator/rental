"use client";

import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import { useTranslations, useLocale } from "next-intl";
import {
  ArrowLeft,
  Wallet,
  Car,
  Fuel,
  Gift,
  CalendarCheck,
  ShieldCheck,
  FileText,
  Users,
  PartyPopper,
  Bell,
  Inbox,
  type LucideIcon,
} from "lucide-react";
import { useClientAppHeader } from "@/shared/lib/client-app-header";
import { ThemeToggle } from "@/widgets/shared/theme-toggle";
import { useAppDispatch } from "@/shared/lib/hooks";
import { setUnreadNotifications } from "@/entities/auth/session";
import {
  groupNotificationsByDay,
  useClientNotifications,
  type NotificationCategory,
  type NotificationItem,
  type NotificationTabKey,
} from "@/entities/client/notification/list";
import {
  NotificationsTabs,
  NotificationGroup,
  NotificationDaySection,
} from "@/widgets/client/notifications";
import { ClientNotificationsSkeleton } from "./client-notifications-skeleton";
import styles from "./client-notifications-page.module.scss";

const INTL_LOCALE: Record<string, string> = {
  ru: "ru-RU",
  en: "en-US",
  kz: "kk-KZ",
  zh: "zh-CN",
};

const CATEGORY_ICON: Record<NotificationCategory, LucideIcon> = {
  finance: Wallet,
  trip: Car,
  promo: Gift,
  booking: CalendarCheck,
  fuel: Fuel,
  rental: Car,
  guarantor: Users,
  application: FileText,
  verification: ShieldCheck,
  system: PartyPopper,
};

function useIntlLocale(): string {
  const locale = useLocale();
  return INTL_LOCALE[locale] ?? "ru-RU";
}

export function ClientNotificationsPage() {
  const router = useRouter();
  const t = useTranslations("clientNotifications");
  const tCommon = useTranslations("common");
  const { setHeader } = useClientAppHeader();
  const intlLocale = useIntlLocale();
  const dispatch = useAppDispatch();

  const [activeTab, setActiveTab] = useState<NotificationTabKey>("all");

  const { items, tabs, unreadCount, loading, loadingMore, hasMore, error, loadMore, refetch } =
    useClientNotifications({ tab: activeTab });

  useEffect(() => {
    if (loading) return;
    const unreadOnPage = items.reduce(
      (acc, it) => acc + (it.isRead ? 0 : 1),
      0,
    );
    const next = Math.max(0, unreadCount - unreadOnPage);
    dispatch(setUnreadNotifications(next));
  }, [dispatch, items, loading, unreadCount]);

  useLayoutEffect(() => {
    setHeader({
      title: t("title"),
      left: (
        <button
          type="button"
          className={styles.headerBackBtn}
          onClick={() => router.back()}
          aria-label={t("back")}
        >
          <ArrowLeft size={20} strokeWidth={1.8} aria-hidden />
        </button>
      ),
      right: (
        <>
          {unreadCount > 0 ? (
            <span className={styles.headerBadge} aria-label={t("unread")}>
              {unreadCount}
            </span>
          ) : null}
          <ThemeToggle ariaLabel={tCommon("actions.themeToggle")} />
        </>
      ),
    });
    return () => setHeader({ title: null, left: null, right: null });
  }, [t, tCommon, setHeader, router, unreadCount]);

  const sentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    if (!hasMore) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          loadMore();
        }
      },
      { rootMargin: "240px 0px" },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [hasMore, loadMore]);

  const today = useMemo(() => new Date(), []);
  const yesterday = useMemo(() => {
    const d = new Date(today);
    d.setDate(d.getDate() - 1);
    return d;
  }, [today]);

  const formatDateLabel = useCallback(
    (dateKey: string): string => {
      const [y, m, d] = dateKey.split("-").map((x) => Number(x));
      if (!y || !m || !d) return dateKey;
      const date = new Date(y, m - 1, d);
      const sameYMD = (a: Date, b: Date) =>
        a.getFullYear() === b.getFullYear() &&
        a.getMonth() === b.getMonth() &&
        a.getDate() === b.getDate();
      if (sameYMD(date, today)) return t("today");
      if (sameYMD(date, yesterday)) return t("yesterday");
      return new Intl.DateTimeFormat(intlLocale, {
        day: "2-digit",
        month: "long",
        year:
          date.getFullYear() === today.getFullYear() ? undefined : "numeric",
      }).format(date);
    },
    [intlLocale, t, today, yesterday],
  );

  const formatTime = useCallback(
    (iso: string): string => {
      const date = new Date(iso);
      if (Number.isNaN(date.getTime())) return "";
      return new Intl.DateTimeFormat(intlLocale, {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }).format(date);
    },
    [intlLocale],
  );

  const formatAmountChip = useCallback(
    (item: NotificationItem): string | null => {
      const amount = item.meta.amount;
      if (typeof amount !== "number" || !Number.isFinite(amount)) return null;
      const sign = item.meta.amountSign === "negative" ? "−" : "+";
      const formatted = new Intl.NumberFormat(intlLocale, {
        useGrouping: false,
      }).format(Math.abs(amount));
      return `${sign}${formatted}₸`;
    },
    [intlLocale],
  );

  const renderIcon = useCallback((item: NotificationItem) => {
    const Icon = CATEGORY_ICON[item.category] ?? Bell;
    return <Icon size={20} strokeWidth={1.8} aria-hidden />;
  }, []);

  const getCategoryLabel = useCallback(
    (item: NotificationItem): string =>
      t(`category.${item.category}` as never),
    [t],
  );

  const labelForTab = useCallback(
    (key: NotificationTabKey): string => t(`tab.${key}` as never),
    [t],
  );

  const sections = useMemo(() => groupNotificationsByDay(items), [items]);

  const moreLabel = useCallback(
    (extra: number): string => t("showMore", { count: extra }),
    [t],
  );
  const hideLabel = t("hide");

  const isInitialLoading = loading && items.length === 0;
  const isEmpty = !loading && !error && items.length === 0;

  return (
    <div className={styles.container}>
      <div className={styles.tabsWrap}>
        <NotificationsTabs
          tabs={tabs}
          activeKey={activeTab}
          onChange={setActiveTab}
          labelFor={labelForTab}
        />
      </div>

      <div className={styles.scroll}>
        {error ? (
          <div className={styles.state}>
            <p className={styles.stateTitle}>{t("errorTitle")}</p>
            <p className={styles.stateText}>{error}</p>
            <button
              type="button"
              className={styles.retryBtn}
              onClick={refetch}
            >
              {t("retry")}
            </button>
          </div>
        ) : null}

        {isInitialLoading ? (
          <ClientNotificationsSkeleton busyLabel={t("title")} />
        ) : null}

        {isEmpty ? (
          <div className={styles.state}>
            <div className={styles.emptyIcon} aria-hidden>
              <Inbox size={32} strokeWidth={1.6} />
            </div>
            <p className={styles.stateTitle}>{t("emptyTitle")}</p>
            <p className={styles.stateText}>{t("emptyText")}</p>
          </div>
        ) : null}

        {sections.length > 0 ? (
          <div className={styles.sections}>
            {sections.map((section) => (
              <NotificationDaySection
                key={section.dateKey}
                dateLabel={formatDateLabel(section.dateKey)}
                count={section.count}
              >
                {section.groups.map((group) => (
                  <NotificationGroup
                    key={group.head.id}
                    group={group}
                    renderIcon={renderIcon}
                    getCategoryLabel={getCategoryLabel}
                    formatTime={formatTime}
                    formatAmountChip={formatAmountChip}
                    moreLabel={moreLabel}
                    hideLabel={hideLabel}
                  />
                ))}
              </NotificationDaySection>
            ))}
          </div>
        ) : null}

        {hasMore ? (
          <div ref={sentinelRef} className={styles.sentinel}>
            {loadingMore ? (
              <span className={styles.loadingMore}>{t("loadingMore")}</span>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
