"use client";

import React, { useEffect } from "react";
import { useTranslations } from "next-intl";
import type { Car } from "@/entities/client/vehicle";
import { cn } from "@/shared/lib/utils";
import {
  VehicleHeader,
  VehiclePhotoSlider,
  VehicleSpecs,
  VehicleAdditionalServices,
  DriverModeToggle,
} from "../shared";
import { ClassicSection } from "../classic";
import { ChauffeurSection } from "../chauffeur";
import { useDriverView } from "../model/use-driver-view";
import { isBoth } from "../model/rental-mode";
import type { DetailLayout, DriverView } from "../model/detail.types";
import styles from "./detail.module.scss";

type Props = {
  car: Car;
  layout?: DetailLayout;
  forceCalcOpen?: boolean;
  initialView?: DriverView | null;
  onDriverViewChange?: (view: DriverView) => void;
  expanded?: boolean;
  /** Отметить карточку как «Ваша аренда» — баннер над фотографиями. */
  isMyRental?: boolean;
  /** У пользователя уже есть активная аренда — CTA «Забронировать» disabled. */
  hasActiveRental?: boolean;
};

export function ClientVehicleDetail({
  car,
  layout = "page",
  forceCalcOpen,
  initialView,
  onDriverViewChange,
  expanded,
  isMyRental = false,
  hasActiveRental = false,
}: Props) {
  const tSheet = useTranslations("clientMap.sheet");
  const [driverView, setDriverView] = useDriverView(car, initialView);
  const isChauffeur = driverView === "chauffeur";
  const both = isBoth(car);
  const isSheet = layout === "sheet";
  const showFull = !isSheet || expanded;

  useEffect(() => {
    if (!both) return;
    onDriverViewChange?.(driverView);
  }, [both, driverView, onDriverViewChange]);

  return (
    <div className={styles.container} data-layout={layout}>
      <div
        className={cn(
          styles.contentScroll,
          isChauffeur && styles.contentScrollChauffeur
        )}
      >
        {isMyRental && (
          <div className={styles.myRentalBanner} role="status">
            {tSheet("yourRental")}
          </div>
        )}
        {car.photos && car.photos.length > 0 && (
          <VehiclePhotoSlider photos={car.photos} name={car.name} />
        )}

        {showFull && (
          <div className={styles.stickyHeader}>
            <VehicleHeader car={car} showChauffeurBadge={isChauffeur} />
            {both && <DriverModeToggle value={driverView} onChange={setDriverView} />}
          </div>
        )}

        {isChauffeur ? (
          <ChauffeurSection car={car} layout={layout} expanded={showFull} />
        ) : (
          <ClassicSection
            car={car}
            layout={layout}
            forceCalcOpen={forceCalcOpen}
            expanded={showFull}
            hasActiveRental={hasActiveRental}
          />
        )}

        {showFull && (
          <>
            <VehicleSpecs car={car} />
            <VehicleAdditionalServices />
          </>
        )}
      </div>
    </div>
  );
}
