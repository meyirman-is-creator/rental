"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAppDispatch } from "@/shared/lib/hooks";
import { setSelectedCar } from "@/entities/client/model/clientMapSlice";
import type { Car } from "@/shared/types/car";

/** List row / card: select vehicle and open map. */
export function useSelectVehicleFromList() {
  const router = useRouter();
  const dispatch = useAppDispatch();

  return useCallback(
    (car: Car) => {
      dispatch(setSelectedCar(car));
      router.push("/client/map");
    },
    [dispatch, router],
  );
}
