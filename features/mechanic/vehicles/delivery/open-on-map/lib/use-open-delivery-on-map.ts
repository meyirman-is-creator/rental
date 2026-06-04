"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAppDispatch } from "@/shared/lib/hooks";
import {
  setSelectedMechanicVehicleId,
  type FleetVehicle,
} from "@/entities/mechanic/vehicle";

/**
 * Click on «Точка авто» в delivery-карточке: запомнить выбранную машину и перейти на карту.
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

/**
 * Click on «Точка доставки»: перейти на карту, центрируя её на координате доставки.
 */
export function useOpenDeliveryDestinationOnMap() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  return useCallback(
    (vehicle: FleetVehicle) => {
      const coord = vehicle.delivery?.coordinates;
      if (!coord) return;
      dispatch(setSelectedMechanicVehicleId(vehicle.id));
      const params = new URLSearchParams({
        focus: "delivery",
        lat: String(coord.latitude),
        lng: String(coord.longitude),
      });
      router.push(`/mechanic/vehicles/map?${params.toString()}`);
    },
    [dispatch, router],
  );
}
