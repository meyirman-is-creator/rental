"use client";

import { useCallback } from "react";
import { useAppDispatch } from "@/shared/lib/hooks";
import {
  setSelectedMechanicVehicleId,
  type FleetVehicle,
} from "@/entities/mechanic/vehicle";
import type { MechanicMapViewState } from "@/widgets/mechanic/vehicles/map";

export function useSelectVehicleOnMap(
  setViewState: (
    update: (prev: MechanicMapViewState) => MechanicMapViewState,
  ) => void,
  focusZoom: number,
) {
  const dispatch = useAppDispatch();
  return useCallback(
    (vehicle: FleetVehicle) => {
      dispatch(setSelectedMechanicVehicleId(vehicle.id));
      if (vehicle.latitude != null && vehicle.longitude != null) {
        const lat = vehicle.latitude;
        const lng = vehicle.longitude;
        setViewState((prev) => ({
          ...prev,
          latitude: lat,
          longitude: lng,
          zoom: focusZoom,
        }));
      }
    },
    [dispatch, setViewState, focusZoom],
  );
}
