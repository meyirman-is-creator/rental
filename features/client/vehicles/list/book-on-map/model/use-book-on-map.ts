"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import type { Car } from "@/entities/client/vehicle";

export function useBookOnMap() {
  const router = useRouter();
  return useCallback(
    (car: Car) => {
      router.push(`/client/vehicles/map?car=${encodeURIComponent(car.id)}`);
    },
    [router],
  );
}
