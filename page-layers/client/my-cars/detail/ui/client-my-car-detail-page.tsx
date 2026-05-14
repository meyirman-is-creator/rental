"use client";

import React, { useLayoutEffect } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { ArrowLeft } from "lucide-react";
import { useClientAppHeader } from "@/shared/lib/client-app-header";
import { ThemeToggle } from "@/widgets/shared/theme-toggle";
import { useMyCarDetail, useMyCarMonths } from "@/entities/client/my-car/detail";
import { useMonthSelector } from "@/features/client/my-cars/detail/month-selector";
import {
  MonthPicker,
  StatsCard,
  TripsList,
  VehicleHeader,
} from "@/widgets/client/my-cars/detail";
import { ClientMyCarDetailSkeleton } from "./client-my-car-detail-skeleton";
import styles from "./client-my-car-detail-page.module.scss";

interface ClientMyCarDetailPageProps {
  carId: string;
}

export function ClientMyCarDetailPage({ carId }: ClientMyCarDetailPageProps) {
  const router = useRouter();
  const t = useTranslations("clientMyCarDetail");
  const tCommon = useTranslations("common");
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
          <ArrowLeft size={20} strokeWidth={1.8} aria-hidden />
        </button>
      ),
      right: <ThemeToggle ariaLabel={tCommon("actions.themeToggle")} />,
    });
    return () => setHeader({ title: null, left: null, right: null });
  }, [t, tCommon, setHeader, router]);

  const {
    vehicle: monthsVehicle,
    months,
    defaultSelection,
    loading: monthsLoading,
    error: monthsError,
    refetch: refetchMonths,
  } = useMyCarMonths(carId);

  const { selection, selectOption, isSelected } = useMonthSelector(defaultSelection);

  const {
    vehicle: detailVehicle,
    selected,
    trips,
    loading: detailLoading,
    error: detailError,
    refetch: refetchDetail,
  } = useMyCarDetail({
    carId,
    month: selection?.month ?? null,
    year: selection?.year ?? null,
  });

  const vehicle = detailVehicle ?? monthsVehicle;

  if (monthsLoading && !vehicle) {
    return (
      <div className={styles.container}>
        <ClientMyCarDetailSkeleton busyLabel={t("loading")} />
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
        {vehicle && <VehicleHeader vehicle={vehicle} />}

        {months.length > 0 && (
          <MonthPicker
            months={months}
            isSelected={isSelected}
            onSelect={selectOption}
          />
        )}

        {detailError ? (
          <div className={styles.error}>
            <p>{t("error")}</p>
            <button
              type="button"
              className={styles.retryBtn}
              onClick={refetchDetail}
            >
              {t("retry")}
            </button>
          </div>
        ) : detailLoading && !selected ? (
          <ClientMyCarDetailSkeleton
            busyLabel={t("loading")}
            withVehicle={false}
            withMonthPicker={false}
          />
        ) : (
          <>
            {selected && <StatsCard stats={selected} />}
            <TripsList trips={trips} carId={carId} />
          </>
        )}
      </div>
    </div>
  );
}
