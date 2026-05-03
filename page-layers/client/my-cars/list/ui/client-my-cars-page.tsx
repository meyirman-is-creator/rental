"use client";

import React, { useLayoutEffect } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { MdArrowBack } from "react-icons/md";
import { useClientAppHeader } from "@/shared/lib/client-app-header";
import { useMyCars } from "@/entities/client/my-car/list";
import { useMyCarsFilters } from "@/features/client/my-cars/list/filters";
import {
  AvailabilityInfoCard,
  MyCarsFilterBar,
  MyCarsList,
} from "@/widgets/client/my-cars";
import { ClientMyCarsSkeleton } from "./client-my-cars-skeleton";
import styles from "./client-my-cars-page.module.scss";

export function ClientMyCarsPage() {
  const router = useRouter();
  const t = useTranslations("clientMyCars");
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

  const { cars, filters, loading, error, refetch } = useMyCars();
  const { state, filteredCars, toggleBodyType, toggleAutoClass } =
    useMyCarsFilters(cars);

  if (loading) {
    return (
      <div className={styles.container}>
        <ClientMyCarsSkeleton busyLabel={t("loading")} />
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.container}>
        <div className={styles.error}>
          <p>{t("error")}</p>
          <button type="button" className={styles.retryBtn} onClick={refetch}>
            {t("retry")}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <MyCarsFilterBar
        available={filters}
        bodyTypes={state.bodyTypes}
        autoClasses={state.autoClasses}
        onToggleBodyType={toggleBodyType}
        onToggleAutoClass={toggleAutoClass}
      />

      <div className={styles.scroll}>
        <AvailabilityInfoCard />

        <p className={styles.carCount}>
          {t("carsCount", { count: filteredCars.length })}
        </p>

        <MyCarsList cars={filteredCars} />
      </div>
    </div>
  );
}
