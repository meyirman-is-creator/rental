"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAppDispatch } from "@/shared/lib/hooks";
import { setSelectedCar } from "@/entities/client/vehicle";
import type { Car } from "@/entities/client/vehicle";

/** List row / card: select vehicle and open map. */
export function useSelectVehicleFromList() {
  const router = useRouter();
  const dispatch = useAppDispatch();

  return useCallback(
    (car: Car) => {
      dispatch(setSelectedCar(car));
      router.push("/client/vehicles/map");
    },
    [dispatch, router],
  );
}
