"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { OverviewInspectionPage } from "@/page-layers/mechanic/inspection/overview";
import { ControlInspectionPage } from "@/page-layers/mechanic/inspection/control";
import { useInspectionOverview } from "@/page-layers/mechanic/inspection/overview/model/use-inspection-overview";
import { OverviewInspectionSkeleton } from "@/widgets/mechanic/inspection/overview";
import styles from "./inspection-status-router.module.scss";

interface Props {
  rentalId: string;
}

// Не рендерим Overview, пока бэк не ответил: useInspectionOverview по
// умолчанию отдаёт `status: "PENDING"` — иначе на каждом заходе сначала
// мигает overview и только потом переключается на пульт. Кэш в
// useInspectionOverviewData делит данные с ControlInspectionPage, так
// что внутренний хук пульта возьмёт их синхронно (без второго запроса).
export function InspectionStatusRouter({ rentalId }: Props) {
  const router = useRouter();
  const { status, car, loading, error } = useInspectionOverview(rentalId);
  const hasData = car.id.length > 0;

  useEffect(() => {
    if (!hasData) return;
    if (status === "COMPLETED" || status === "CANCELLED") {
      router.replace("/mechanic/vehicles/list");
    }
  }, [hasData, status, router]);

  if (!hasData) {
    if (error && !loading) {
      return (
        <div className={styles.page}>
          <p className={styles.err}>{error}</p>
        </div>
      );
    }
    return (
      <div className={styles.page}>
        <main className={styles.main}>
          <OverviewInspectionSkeleton />
        </main>
      </div>
    );
  }

  if (status === "IN_USE") {
    return <ControlInspectionPage rentalId={rentalId} />;
  }
  if (status === "COMPLETED" || status === "CANCELLED") {
    // Короткий пустой кадр, пока useEffect-редирект не отработает.
    return <div className={styles.page} />;
  }
  return <OverviewInspectionPage rentalId={rentalId} />;
}
