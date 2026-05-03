"use client";

import React, { useLayoutEffect } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { MdArrowBack } from "react-icons/md";
import { useClientAppHeader } from "@/shared/lib/client-app-header";
import {
  useClientTripsList,
  useClientTripsMonths,
} from "@/entities/client/trip/list";
import { useClientTripsMonthSelector } from "@/features/client/trips/list/month-selector";
import {
  ClientTripsList,
  TripsMonthPicker,
  TripsMonthStats,
} from "@/widgets/client/trips/list";
import { ClientTripsListSkeleton } from "./client-trips-list-skeleton";
import styles from "./client-trips-list-page.module.scss";

export function ClientTripsPage() {
  const router = useRouter();
  const t = useTranslations("clientTrips");
  const { setHeader } = useClientAppHeader();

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
          <MdArrowBack size={22} aria-hidden />
        </button>
      ),
      right: null,
    });
    return () => setHeader({ title: null, left: null, right: null });
  }, [t, setHeader, router]);

  const {
    months,
    defaultSelection,
    loading: monthsLoading,
    error: monthsError,
    refetch: refetchMonths,
  } = useClientTripsMonths();

  const { selection, selectOption, isSelected } =
    useClientTripsMonthSelector(defaultSelection);

  const {
    selected,
    trips,
    loading: listLoading,
    error: listError,
    refetch: refetchList,
  } = useClientTripsList({
    month: selection?.month ?? null,
    year: selection?.year ?? null,
  });

  if (monthsLoading && months.length === 0) {
    return (
      <div className={styles.container}>
        <ClientTripsListSkeleton busyLabel={t("loading")} />
      </div>
    );
  }

  if (monthsError) {
    return (
      <div className={styles.container}>
        <div className={styles.error}>
          <p>{t("error")}</p>
          <button
            type="button"
            className={styles.retryBtn}
            onClick={refetchMonths}
          >
            {t("retry")}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.scroll}>
        <div className={styles.hero}>
          <h2 className={styles.heroTitle}>{t("heroTitle")}</h2>
          <p className={styles.heroSubtitle}>{t("heroSubtitle")}</p>
        </div>

        {months.length > 0 && (
          <TripsMonthPicker
            months={months}
            isSelected={isSelected}
            onSelect={selectOption}
          />
        )}

        {listError ? (
          <div className={styles.error}>
            <p>{t("error")}</p>
            <button
              type="button"
              className={styles.retryBtn}
              onClick={refetchList}
            >
              {t("retry")}
            </button>
          </div>
        ) : listLoading && !selected ? (
          <ClientTripsListSkeleton
            busyLabel={t("loading")}
            withHero={false}
            withMonthPicker={false}
          />
        ) : (
          <>
            {selected && <TripsMonthStats stats={selected} />}
            <ClientTripsList
              trips={trips}
              buildHref={(trip) => `/client/trips/${trip.id}`}
            />
          </>
        )}
      </div>
    </div>
  );
}
