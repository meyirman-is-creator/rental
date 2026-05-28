"use client";

import { useMemo } from "react";
import type { Car } from "@/entities/client/vehicle";
import {
  computeChauffeurPricing,
  type ChauffeurPricing,
} from "../lib/compute-chauffeur-pricing";
import type { ChauffeurBillKind } from "./chauffeur.types";

type Args = {
  car: Car;
  billKind: ChauffeurBillKind;
  units: number;
  bodyguardOn: boolean;
  bodyguardCount: number;
};

export function useChauffeurCalc(args: Args): ChauffeurPricing {
  const { car, billKind, units, bodyguardOn, bodyguardCount } = args;
  return useMemo(
    () =>
      computeChauffeurPricing({
        car,
        billKind,
        units,
        bodyguardOn,
        bodyguardCount,
      }),
    [car, billKind, units, bodyguardOn, bodyguardCount]
  );
}
