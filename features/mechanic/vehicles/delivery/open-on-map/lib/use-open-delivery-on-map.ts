"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAppDispatch } from "@/shared/lib/hooks";
import {
  setSelectedMechanicVehicleId,
  type FleetVehicle,
} from "@/entities/mechanic/vehicle";

/**
 * Click on «На карте» в delivery-карточке: запомнить выбранную машину и перейти на карту.
 */
export function useOpenDeliveryOnMap() {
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
