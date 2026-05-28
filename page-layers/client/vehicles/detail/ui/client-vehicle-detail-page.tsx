"use client";

import React, { useCallback, useLayoutEffect, useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { ArrowLeft } from "lucide-react";
import { useClientAppHeader } from "@/shared/lib/client-app-header";
import { useAppSelector } from "@/shared/lib/hooks";
import {
  selectShowcaseVehicles,
  useShowcaseWithPositions,
} from "@/entities/client/vehicle";
import {
  ClientVehicleDetail,
  type DriverView,
} from "@/widgets/client/vehicles/detail";
import styles from "./client-vehicle-detail-page.module.scss";

function parseDriverView(raw: string | null): DriverView | null {
  if (raw === "chauffeur" || raw === "classic") return raw;
  return null;
}

type Props = { carId: string };

export function ClientVehicleDetailPage({ carId }: Props) {
  const t = useTranslations("clientMap.detail");
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { setHeader } = useClientAppHeader();
  const { phase, retry } = useShowcaseWithPositions("default");
  const showcase = useAppSelector(selectShowcaseVehicles);

  const car = useMemo(
    () => showcase.find((c) => c.id === carId) ?? null,
    [showcase, carId]
  );

  const initialView = useMemo(
    () => parseDriverView(searchParams.get("mode")),
    [searchParams]
  );

  const handleDriverViewChange = useCallback(
    (view: DriverView) => {
      const current = searchParams.get("mode");
      if (current === view) return;
      const next = new URLSearchParams(searchParams.toString());
      next.set("mode", view);
      router.replace(`${pathname}?${next.toString()}`, { scroll: false });
    },
    [pathname, router, searchParams]
  );

  useLayoutEffect(() => {
    setHeader({
      title: car?.name ?? t("title"),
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
      right: <></>,
    });
    return () => setHeader({ title: null, left: null, right: null });
  }, [car?.name, t, setHeader, router]);

  if (phase === "loading" && !car) {
    return (
      <div className={styles.container}>
        <div className={styles.state}>
          <div className={styles.spinner} aria-hidden />
          <p className={styles.stateText}>{t("loading")}</p>
        </div>
      </div>
    );
  }

  if (phase === "error" && !car) {
    return (
      <div className={styles.container}>
        <div className={styles.state}>
          <h2 className={styles.stateTitle}>{t("errorTitle")}</h2>
          <p className={styles.stateText}>{t("errorText")}</p>
          <button type="button" className={styles.stateBtn} onClick={retry}>
            {t("retry")}
          </button>
        </div>
      </div>
    );
  }

  if (!car) {
    return (
      <div className={styles.container}>
        <div className={styles.state}>
          <h2 className={styles.stateTitle}>{t("notFoundTitle")}</h2>
          <p className={styles.stateText}>{t("notFoundText")}</p>
          <button
            type="button"
            className={styles.stateBtn}
            onClick={() => router.push("/client/vehicles/map")}
          >
            {t("backToMap")}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.scroll}>
        <ClientVehicleDetail
          car={car}
          layout="page"
          initialView={initialView}
          onDriverViewChange={handleDriverViewChange}
        />
      </div>
    </div>
  );
}
