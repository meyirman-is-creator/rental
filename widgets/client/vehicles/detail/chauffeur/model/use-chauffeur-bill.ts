"use client";

import { useCallback, useEffect, useState } from "react";
import type { Car } from "@/entities/client/vehicle";
import type { ChauffeurBillKind } from "./chauffeur.types";
import {
  clampBodyguardCount,
  getDriverHourlyMinor,
  getMinTimeUnits,
  resolveEffectiveBillKind,
} from "../lib/compute-chauffeur-pricing";

export function useChauffeurBill(car: Car) {
  const ch = car.chauffeur;
  const [billKind, setBillKindRaw] = useState<ChauffeurBillKind>("hourly");
  const initialEffective = resolveEffectiveBillKind(car, "hourly");
  const [units, setUnits] = useState(() => getMinTimeUnits(car, initialEffective));
  const [bodyguardOn, setBodyguardOn] = useState(false);
  const defaultBgCount = ch ? clampBodyguardCount(ch, ch.chauffeur_bodyguard_count_default ?? 1) : 1;
  const [bodyguardCount, setBodyguardCountRaw] = useState(defaultBgCount);

  // Если API даёт только один из тарифов — фиксируем его автоматически.
  useEffect(() => {
    if (!ch) return;
    const dh = getDriverHourlyMinor(ch);
    const d12 = Math.round(ch.chauffeur_owner_driver_12h_amount_minor ?? 0);
    if (dh <= 0 && d12 > 0) setBillKindRaw("12h");
    else if (d12 <= 0 && dh > 0) setBillKindRaw("hourly");
  }, [ch]);

  // При смене тарифа подтягиваем минимальное число единиц и сбрасываем охрану.
  const setBillKind = useCallback(
    (next: ChauffeurBillKind) => {
      setBillKindRaw(next);
      const kind = resolveEffectiveBillKind(car, next);
      setUnits(getMinTimeUnits(car, kind));
      setBodyguardOn(false);
      if (ch) setBodyguardCountRaw(clampBodyguardCount(ch, ch.chauffeur_bodyguard_count_default ?? 1));
    },
    [car, ch]
  );

  // Не даём провалиться ниже минимума при смене car.
  useEffect(() => {
    const kind = resolveEffectiveBillKind(car, billKind);
    const minU = getMinTimeUnits(car, kind);
    setUnits((u) => (u < minU ? minU : u));
  }, [car, billKind]);

  const setBodyguardCount = useCallback(
    (next: number) => {
      if (!ch) return;
      setBodyguardCountRaw(clampBodyguardCount(ch, next));
    },
    [ch]
  );

  return {
    billKind,
    setBillKind,
    units,
    setUnits,
    bodyguardOn,
    setBodyguardOn,
    bodyguardCount,
    setBodyguardCount,
  };
}
