"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAppDispatch } from "@/shared/lib/hooks";
import {
  setSelectedMechanicVehicleId,
  type FleetVehicle,
} from "@/entities/mechanic/vehicle";

/**
 * Click on a card in the list:
 *  1) запоминаем id выбранной машины в Redux,
 *  2) переходим на карту — она прочитает selectedId на mount и центрирует камеру + раскроет sheet.
 */
export function useSelectVehicleFromList() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  return useCallback(
    (vehicle: FleetVehicle) => {
      dispatch(setSelectedMechanicVehicleId(vehicle.id));
      router.push("/mechanic/vehicles/map");
    },
    [dispatch, router],
  );
}
