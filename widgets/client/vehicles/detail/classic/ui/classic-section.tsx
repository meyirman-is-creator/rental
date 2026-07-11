"use client";

import React, { useCallback } from "react";
import { useTranslations } from "next-intl";
import type { Car } from "@/entities/client/vehicle";
import { useBookClassic } from "@/features/client/vehicles/detail/classic/book";
import type { DetailLayout } from "../../model/detail.types";
import { useClassicTariff } from "../model/use-classic-tariff";
import { useClassicCalc } from "../model/use-classic-calc";
import { TariffSelector } from "./tariff-selector/tariff-selector";
import { ClassicCalc } from "./classic-calc/classic-calc";
import { ClassicActionLinks } from "./classic-action-links/classic-action-links";
import { ClassicCta } from "./classic-cta/classic-cta";
import { ReserveErrorDialog } from "./reserve-error-dialog";
import type { ClassicTariff } from "../model/classic.types";
import styles from "./classic-section.module.scss";

type Props = {
  car: Car;
  layout: DetailLayout;
  forceCalcOpen?: boolean;
  onTariffChange?: (tariff: ClassicTariff) => void;
  expanded?: boolean;
  /** У пользователя уже есть активная аренда — CTA «Забронировать» disabled. */
  hasActiveRental?: boolean;
};

export function ClassicSection({
  car,
  layout,
  forceCalcOpen,
  onTariffChange,
  expanded = true,
  hasActiveRental = false,
}: Props) {
  const t = useTranslations("clientMap.calcTrip");
  const [tariff, setTariff] = useClassicTariff(car);
  const calc = useClassicCalc(car, tariff);
  const { book, error: bookError, clearError, pending } = useBookClassic(
    car,
    tariff,
  );

  const handleTariff = useCallback(
    (next: ClassicTariff) => {
      setTariff(next);
      onTariffChange?.(next);
    },
    [setTariff, onTariffChange]
  );

  return (
    <>
      <div className={styles.section}>
        <TariffSelector car={car} value={tariff} onChange={handleTariff} />
        {expanded && tariff === "day" && (
          <button type="button" className={styles.managerDiscountBtn}>
            {t("contactManagerDiscount")}
          </button>
        )}
        {expanded && (
          <>
            <ClassicCalc
              car={car}
              tariff={tariff}
              hours={calc.hours}
              setHours={calc.setHours}
              days={calc.days}
              setDays={calc.setDays}
              pricing={calc.pricing}
              forceOpen={forceCalcOpen}
            />
            <ClassicActionLinks car={car} />
          </>
        )}
      </div>

      <ClassicCta
        total={calc.pricing.total}
        onBook={book}
        layout={layout}
        loading={pending}
        tariff={tariff}
        hours={calc.hours}
        days={calc.days}
        hasActiveRental={hasActiveRental}
      />

      <ReserveErrorDialog error={bookError} onClose={clearError} />
    </>
  );
}
