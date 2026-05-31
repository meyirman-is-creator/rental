"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAppDispatch } from "@/shared/lib/hooks";
import { setSelectedMechanicVehicleId } from "@/entities/mechanic/vehicle";

/**
 * Из списка отправляем механика на карту с заранее выбранной машиной
 * и автозапуском draw-route (карта читает ?action=draw-route).
 */
export function useHandoffToMap() {
  const router = useRouter();
  const dispatch = useAppDispatch();

  return useCallback(
    (vehicleId: string) => {
      dispatch(setSelectedMechanicVehicleId(vehicleId));
      const params = new URLSearchParams({
        vehicle: vehicleId,
        action: "draw-route",
      });
      router.push(`/mechanic/vehicles/map?${params.toString()}`);
    },
    [router, dispatch],
  );
}
