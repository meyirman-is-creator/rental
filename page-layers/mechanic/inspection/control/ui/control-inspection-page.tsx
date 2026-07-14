"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, ChevronUp } from "lucide-react";
import { useTranslations } from "next-intl";
import { useInspectionOverview } from "@/features/mechanic/inspection/overview";
import { useTelemetryWarning } from "@/features/mechanic/inspection/flow/complete/hooks/use-telemetry-warning";
import { useInspectionRoute } from "@/features/mechanic/inspection/control/route/use-inspection-route";
import { useAppSelector } from "@/shared/lib/hooks";
import { selectUser } from "@/entities/auth/session";
import type { ContractRenterData } from "@/shared/contracts";
import { VehicleStateCard } from "@/widgets/mechanic/inspection/flow/vehicle-state";
import { InspectionRouteSheet } from "@/widgets/mechanic/inspection/control/route-sheet";
import { LastRenterBlock } from "@/widgets/mechanic/inspection/control/last-renter-block";
import { KeyRemoteCard } from "@/widgets/mechanic/inspection/control/key-remote-card";
import { ProgressHeader } from "@/widgets/mechanic/inspection/flow/progress-header/ui/progress-header";
import { MechanicCommandStatusProvider } from "@/widgets/mechanic/inspection/shared/command-overlay";
import { getPhaseSteps } from "@/entities/mechanic/inspection/flow";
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
//   5) Sticky CTA          — «Начать завершение осмотра» → /flow с
//                            прогресс-шапкой текущей фазы сверху.
//
// Telemetry опрашивается здесь раз в 12 c — пульт даёт механику живое
// состояние машины (статус замков для брелка + лента VehicleStateCard).
// На остальных страницах вне /flow telemetry отключена.
//
// Все read-only данные берутся из useInspectionOverview — он шарит кэш
// со status-роутером, второй сетевой запрос не делается.
export function ControlInspectionPage({ rentalId }: Props) {
  return (
    <MechanicCommandStatusProvider>
      <ControlInspectionPageInner rentalId={rentalId} />
    </MechanicCommandStatusProvider>
  );
}

// Provider на корне пульта: overlay доступен для `KeyRemoteCard` (три
// команды open/close/give/take) и любых будущих ручных дёрганий машины
// из этого экрана.
function ControlInspectionPageInner({ rentalId }: Props) {
  const router = useRouter();
  const t = useTranslations("mechanicInspectionControl");
  // Адаптивный label CTA — берём из overview-namespace'а, чтобы не
  // дублировать переводы pipeline-шагов («Загрузить фото кузова»,
  // «Прочитать гайд и завершить осмотр» и т.д.). Прогресс-лейблы
  // (для ProgressHeader) живут во flow-namespace'е.
  const tOverview = useTranslations("mechanicInspectionOverview");
  const tFlow = useTranslations("mechanicInspectionFlow");
  // Показ футера: по дефолту открыт, тапом по chevron-tab механик
  // может свернуть, чтобы контент пульта занимал больше высоты.
  // Состояние локальное — при перезаходе на экран футер снова видимый.
  const [footerOpen, setFooterOpen] = useState<boolean>(true);
  const overview = useInspectionOverview(rentalId);
  const {
    car,
    acceptedAt,
    startedAt,
    inspectionLimitSeconds,
    nextStep,
    lastRenter,
    lastRental,
    loading,
    error,
  } = overview;

  // Механик — сторона, подписывающая акт «приёма-передачи», поэтому в
  // шапку договора идут ЕГО данные из `session.user`, а не прошлый
  // арендатор машины (тот показывается ниже в LastRenterBlock).
  const currentUser = useAppSelector(selectUser);
  const signingRenter: ContractRenterData | null = currentUser
    ? {
        id: currentUser.id,
        firstName: currentUser.firstName,
        lastName: currentUser.lastName,
        middleName: currentUser.middleName,
        phoneNumber: currentUser.phone,
        digitalSignature: currentUser.digitalSignature,
      }
    : null;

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
          nextStep={nextStep}
        />

        <InspectionRouteSheet
          data={route.data}
          startedAt={startedAt}
          car={car}
          renter={signingRenter}
          rentalId={rentalId}
        />

        <VehicleStateCard
          data={telemetry.data}
          pending={telemetry.pending}
          onRefresh={() => void telemetry.hardRefresh()}
        />

        <LastRenterBlock renter={lastRenter} rental={lastRental} />
      </main>

      <div
        className={`${styles.stickyFooter} ${footerOpen ? "" : styles.stickyFooterHidden}`}
      >
        {/* Ручка сверху — chevron-tab. Всегда видима, тапом переключает
            видимость футера. Когда footer свёрнут — footerBody схлопывается
            через max-height/padding, tab остаётся торчать над MechanicBottomNav. */}
        <button
          type="button"
          className={styles.footerTab}
          onClick={() => setFooterOpen((v) => !v)}
          aria-label={footerOpen ? t("footer.hide") : t("footer.show")}
          aria-expanded={footerOpen}
        >
          {footerOpen ? (
            <ChevronDown size={16} strokeWidth={2.4} aria-hidden />
          ) : (
            <ChevronUp size={16} strokeWidth={2.4} aria-hidden />
          )}
        </button>

        <div className={styles.footerBody}>
          {/* Прогресс фазы — тот же ProgressHeader, что в overview/flow:
              свёрнутый вид показывает «Текущий шаг · N/total · ▾» с тонкой
              полосой; разворачивается тапом в полный чек-лист. На IN_USE
              это всегда after-фаза. */}
          {nextStep ? (
            <div className={styles.progress}>
              <ProgressHeader
                steps={getPhaseSteps(nextStep).map((s) => ({
                  key: s,
                  label: tFlow(`phaseLabels.${s.replace(/\./g, "-")}`),
                }))}
                currentIndex={Math.max(
                  0,
                  getPhaseSteps(nextStep).indexOf(nextStep),
                )}
              />
            </div>
          ) : null}
          <button
            type="button"
            className={styles.primary}
            onClick={() => router.push(`/mechanic/inspection/${rentalId}/flow`)}
          >
            {tOverview(`cta.${nextStep ?? "continue"}`)}
          </button>
        </div>
      </div>
    </div>
  );
}
