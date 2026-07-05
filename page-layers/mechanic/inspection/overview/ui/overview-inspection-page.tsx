"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  getPhaseSteps,
  type NextStep,
} from "@/entities/mechanic/inspection/flow";
import {
  OverviewInspectionSkeleton,
  CarInfoHeader,
  CarPhotoSlider,
  InspectionPhotosStrip,
  InspectionTimer,
  LastRenterReview,
  TwoGisLink,
} from "@/widgets/mechanic/inspection/overview";
import { StepFooter } from "@/widgets/mechanic/inspection/flow/step-footer/ui/step-footer";
import { useInspectionOverview } from "@/features/mechanic/inspection/overview";
import styles from "./overview-inspection-page.module.scss";

interface Props {
  rentalId: string;
}

// Корневая страница `/mechanic/inspection/{rentalId}` — обзор активного
// осмотра. Карточка машины + предыдущий арендатор + фото до/после +
// 2ГИС + sticky CTA в пошаговый pipeline (/flow).
//
// Источник данных — `useInspectionOverview` → `/{id}/overview` (один
// запрос). Live checklist и contracts остаются для flow-страницы.
export function OverviewInspectionPage({ rentalId }: Props) {
  const router = useRouter();
  const t = useTranslations("mechanicInspectionOverview");
  const tFlow = useTranslations("mechanicInspectionFlow");

  const {
    status,
    nextStep,
    car,
    coords,
    photosBefore,
    photosAfter,
    lastRenter,
    lastRental,
    fuelLevel,
    openPrice,
    acceptedAt,
    startedAt,
    inspectionLimitSeconds,
    loading,
    error,
  } = useInspectionOverview(rentalId);

  const hasData = car.id.length > 0;

  if (loading && !hasData) {
    return (
      <div className={styles.page}>
        <main className={styles.main}>
          <OverviewInspectionSkeleton />
        </main>
      </div>
    );
  }

  if (error && !hasData) {
    return (
      <div className={styles.loader}>
        <p>{t("loadError")}</p>
        <p className={styles.err}>{error}</p>
      </div>
    );
  }

  if (!hasData) return null;

  const cta = ctaFor(status, nextStep, t);
  // Чек-лист фазы для footer'а — те же before/after-массивы, что во
  // flow, лейблы из `phaseLabels.*`. На терминальных статусах
  // (COMPLETED/CANCELLED) progress скрываем — pipeline пройден.
  const progress = cta.progressStep
    ? (() => {
        const phaseSteps = getPhaseSteps(cta.progressStep);
        return {
          steps: phaseSteps.map((s) => ({
            key: s,
            label: tFlow(`phaseLabels.${s.replace(/\./g, "-")}`),
          })),
          currentIndex: Math.max(0, phaseSteps.indexOf(cta.progressStep)),
        };
      })()
    : null;

  const onPrimary = () => {
    if (cta.target === "flow") {
      router.push(`/mechanic/inspection/${rentalId}/flow`);
    } else if (cta.target === "vehicles") {
      router.push("/mechanic/vehicles/list");
    }
  };

  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <CarPhotoSlider photos={car.photos} alt={car.name} />

        <CarInfoHeader
          name={car.name}
          plateNumber={car.plateNumber}
          status={status}
          fuelLevel={fuelLevel}
          openPrice={openPrice}
        />

        {acceptedAt ? (
          <InspectionTimer
            acceptedAt={acceptedAt}
            startedAt={startedAt}
            limitSeconds={inspectionLimitSeconds}
          />
        ) : null}

        {coords ? (
          <TwoGisLink
            latitude={coords.lat}
            longitude={coords.lon}
            label={t("openIn2gis")}
          />
        ) : null}

        <LastRenterReview renter={lastRenter} rental={lastRental} />

        <InspectionPhotosStrip
          title={t("photosBefore")}
          photos={photosBefore}
        />
        <InspectionPhotosStrip
          title={t("photosAfter")}
          photos={photosAfter}
        />
      </main>

      <div className={styles.stickyFooter}>
        {/* Единый StepFooter — тот же, что в /flow-визарде. Даёт «сквозной»
            visual: юзер переходит из overview в flow, видит идентичный
            футер с той же CTA-кнопкой, прогрессом и safe-area. */}
        <StepFooter
          primaryLabel={cta.label}
          onPrimary={onPrimary}
          progress={progress ?? undefined}
        />
      </div>
    </div>
  );
}

interface Cta {
  label: string;
  target: "flow" | "vehicles";
  /** Какой шаг показывать в прогрессе. null — done-стейт. */
  progressStep: NextStep | null;
}

function ctaFor(
  status: "PENDING" | "IN_USE" | "COMPLETED" | "CANCELLED",
  nextStep: NextStep | null,
  t: (key: string) => string,
): Cta {
  if (status === "COMPLETED" || status === "CANCELLED") {
    return {
      label: t("backToList"),
      target: "vehicles",
      progressStep: null,
    };
  }
  return {
    label: t(`cta.${nextStep ?? "continue"}`),
    target: "flow",
    progressStep: nextStep,
  };
}
