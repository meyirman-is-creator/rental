"use client";

import { useMemo, useState } from "react";
import type { MyCar } from "@/entities/client/my-car/list";

export type MyCarsFilterState = {
  bodyTypes: Set<string>;
  autoClasses: Set<string>;
};

export const EMPTY_FILTER_STATE: MyCarsFilterState = {
  bodyTypes: new Set(),
  autoClasses: new Set(),
};

export function useMyCarsFilters(cars: MyCar[]) {
  const [bodyTypes, setBodyTypes] = useState<Set<string>>(new Set());
  const [autoClasses, setAutoClasses] = useState<Set<string>>(new Set());

  const filteredCars = useMemo(() => {
    return cars.filter((car) => {
      if (bodyTypes.size > 0) {
        const value = (car.body_type ?? "").toUpperCase();
        if (!bodyTypes.has(value)) return false;
      }
      if (autoClasses.size > 0) {
        const value = (car.auto_class ?? "").toUpperCase();
        if (!autoClasses.has(value)) return false;
      }
      return true;
    });
  }, [cars, bodyTypes, autoClasses]);

  const togglers = useMemo(
    () => ({
      toggleBodyType: (val: string) =>
        setBodyTypes((prev) => {
          const next = new Set(prev);
          if (next.has(val)) next.delete(val);
          else next.add(val);
          return next;
        }),
      toggleAutoClass: (val: string) =>
        setAutoClasses((prev) => {
          const next = new Set(prev);
          if (next.has(val)) next.delete(val);
          else next.add(val);
          return next;
        }),
    }),
    [],
  );

  return {
    state: { bodyTypes, autoClasses } as MyCarsFilterState,
    filteredCars,
    ...togglers,
  };
}
