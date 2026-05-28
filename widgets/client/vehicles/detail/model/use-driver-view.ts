"use client";

import { useState } from "react";
import type { Car } from "@/entities/client/vehicle";
import type { DriverView } from "./detail.types";
import { isBoth, isChauffeurOnly } from "./rental-mode";

export function useDriverView(
  car: Car,
  initialOverride?: DriverView | null
): [DriverView, (next: DriverView) => void] {
  let initial: DriverView;
  if (isChauffeurOnly(car)) {
    initial = "chauffeur";
  } else if (isBoth(car) && initialOverride) {
    initial = initialOverride;
  } else {
    initial = "classic";
  }
  return useState<DriverView>(initial);
}
