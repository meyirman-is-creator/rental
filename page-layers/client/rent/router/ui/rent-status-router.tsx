"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useRentOverviewData } from "@/entities/client/rent/overview";
import { RentOverviewPage } from "@/page-layers/client/rent/overview";
import { RentDrivePage } from "@/page-layers/client/rent/drive";
import styles from "./rent-status-router.module.scss";

interface Props {
  rentalId: string;
}

// Status-router клиентского rent v2.
// Зеркало `inspection-status-router.tsx`, но с двумя ветвями вместо
// одной: при IN_USE дополнительно смотрим на `return_started_at` —
// клиент в езде (Drive) или уже начал возврат (редирект на /flow).
//
// Тот же module-level CACHE/IN_FLIGHT, что и в Drive-странице — данные
// делятся синхронно, на переходе нет лишнего фетча.
export function RentStatusRouter({ rentalId }: Props) {
  const router = useRouter();
  const { data, loading, error } = useRentOverviewData(rentalId);

  useEffect(() => {
    if (!data) return;
    if (data.status === "COMPLETED") {
      router.replace("/client/trips");
      return;
    }
    if (data.status === "CANCELLED") {
      router.replace("/client/vehicles");
      return;
    }
    if (data.status === "IN_USE" && data.return_started_at) {
      // Клиент уже начал возврат → Flow рендерит after-фазу.
      router.replace(`/client/rent/${rentalId}/flow`);
    }
  }, [data, rentalId, router]);

  if (loading && !data) {
    return (
      <div className={styles.page}>
        <main className={styles.main}>
          <div className={styles.skeleton} />
        </main>
      </div>
    );
  }
  if (error && !data) {
    return (
      <div className={styles.page}>
        <p className={styles.err}>{error}</p>
      </div>
    );
  }
  if (!data) return null;

  if (data.status === "RESERVED") {
    return <RentOverviewPage rentalId={rentalId} />;
  }
  if (data.status === "IN_USE" && !data.return_started_at) {
    return <RentDrivePage rentalId={rentalId} />;
  }
  // Финальные статусы или IN_USE+return_started_at — useEffect уже
  // редиректит, отдаём пустой кадр.
  return <div className={styles.page} />;
}
