"use client";

import React, { useCallback } from "react";
import type { Car } from "@/entities/client/vehicle";
import { useBookClassic } from "@/features/client/vehicles/detail/classic/book";
import type { DetailLayout } from "../../model/detail.types";
import { useClassicTariff } from "../model/use-classic-tariff";
import { useClassicCalc } from "../model/use-classic-calc";
import { TariffSelector } from "./tariff-selector/tariff-selector";
import { ClassicCalc } from "./classic-calc/classic-calc";
import { ClassicIncluded } from "./classic-included/classic-included";
import { ClassicActionLinks } from "./classic-action-links/classic-action-links";
import { ClassicCta } from "./classic-cta/classic-cta";
import type { ClassicTariff } from "../model/classic.types";
import styles from "./classic-section.module.scss";

type Props = {
  car: Car;
  layout: DetailLayout;
  forceCalcOpen?: boolean;
  onTariffChange?: (tariff: ClassicTariff) => void;
};

export function ClassicSection({ car, layout, forceCalcOpen, onTariffChange }: Props) {
  const [tariff, setTariff] = useClassicTariff();
  const calc = useClassicCalc(car, tariff);
  const book = useBookClassic(car, tariff);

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
        <ClassicIncluded tariff={tariff} />
      </div>

      <ClassicCta total={calc.pricing.total} onBook={book} layout={layout} />
    </>
  );
}
