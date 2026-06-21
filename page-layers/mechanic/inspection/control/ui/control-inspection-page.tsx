"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useInspectionOverview } from "@/page-layers/mechanic/inspection/overview/model/use-inspection-overview";
import { useTelemetryWarning } from "@/features/mechanic/inspection/flow/complete/hooks/use-telemetry-warning";
import { useInspectionRoute } from "@/features/mechanic/inspection/control/route/use-inspection-route";
import { VehicleStateCard } from "@/widgets/mechanic/inspection/flow/vehicle-state";
import { InspectionRouteSheet } from "@/widgets/mechanic/inspection/control/route-sheet";
import { LastRenterBlock } from "@/widgets/mechanic/inspection/control/last-renter-block";
import { KeyRemoteCard } from "@/widgets/mechanic/inspection/control/key-remote-card";
import styles from "./control-inspection-page.module.scss";

interface Props {
  rentalId: string;
}

// Пульт механика для IN_USE.
//
// Композиция сверху вниз:
//   1) KeyRemoteCard       — стилизованный брелок с 3 командами
//                            (give/take_key, open/close_locks) + встроенный
//                            таймер активного осмотра под header'ом.
//   2) InspectionRouteSheet — путевой лист + кнопка «Открыть акт».
//   3) VehicleStateCard    — горизонтальная лента телеметрии (авто-скролл).
//   4) LastRenterBlock     — предыдущий клиент + фото до/после аренды.
//   5) Sticky CTA          — «Начать завершение осмотра» → /flow.
//
// Все read-only данные берутся из useInspectionOverview — он шарит кэш
// со status-роутером, второй сетевой запрос не делается.
export function ControlInspectionPage({ rentalId }: Props) {
  const router = useRouter();
  const t = useTranslations("mechanicInspectionControl");
  const overview = useInspectionOverview(rentalId);
  const {
    car,
    acceptedAt,
    startedAt,
    inspectionLimitSeconds,
    lastRenter,
    lastRenterRaw,
    lastRental,
    loading,
    error,
  } = overview;

  // Polling: телеметрия 12 с (под план 10–15 с), маршрут 15 с.
  const telemetry = useTelemetryWarning(rentalId, {
    enabled: true,
    intervalMs: 12000,
  });
  const route = useInspectionRoute(rentalId, {
    enabled: true,
    intervalMs: 15000,
  });

  const hasData = car.id.length > 0;
  if (loading && !hasData) {
    return (
      <div className={styles.page}>
        <p className={styles.loaderState}>{t("loading")}</p>
      </div>
    );
  }
  if (error && !hasData) {
    return (
      <div className={styles.page}>
        <main className={styles.main}>
          <p className={styles.error}>{error}</p>
        </main>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <KeyRemoteCard
          rentalId={rentalId}
          carName={car.name || t("fallbackTitle")}
          carPhoto={car.photos[0] ?? null}
          telemetry={telemetry.data}
          acceptedAt={acceptedAt}
          startedAt={startedAt}
          inspectionLimitSeconds={inspectionLimitSeconds}
        />

        <InspectionRouteSheet
          data={route.data}
          startedAt={startedAt}
          car={car}
          renter={lastRenterRaw}
          rentalId={rentalId}
        />

        <VehicleStateCard
          data={telemetry.data}
          pending={telemetry.pending}
          onRefresh={() => void telemetry.refresh()}
        />

        <LastRenterBlock renter={lastRenter} rental={lastRental} />
      </main>

      <div className={styles.stickyFooter}>
        <button
          type="button"
          className={styles.primary}
          onClick={() => router.push(`/mechanic/inspection/${rentalId}/flow`)}
        >
          {t("goToFlow")}
        </button>
      </div>
    </div>
  );
}
