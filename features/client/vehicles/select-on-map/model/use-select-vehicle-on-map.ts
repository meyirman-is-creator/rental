"use client";

import { useCallback, type Dispatch, type SetStateAction } from "react";
import { useAppDispatch } from "@/shared/lib/hooks";
import { setSelectedCar } from "@/entities/client/model/clientMapSlice";
import type { Car } from "@/shared/types/car";
import type { ClientMapViewState } from "@/features/client/map/lib/map-view-state";

const DEFAULT_CAR_FOCUS_ZOOM = 15;

/** Map marker tap: select vehicle and focus camera on it. */
export function useSelectVehicleOnMap(
  setViewState: Dispatch<SetStateAction<ClientMapViewState>>,
  carFocusZoom: number = DEFAULT_CAR_FOCUS_ZOOM,
) {
  const dispatch = useAppDispatch();

  return useCallback(
    (car: Car) => {
      dispatch(setSelectedCar(car));
      if (car.latitude != null && car.longitude != null) {
        setViewState({
          longitude: car.longitude,
          latitude: car.latitude,
          zoom: carFocusZoom,
        });
      }
    },
    [dispatch, setViewState, carFocusZoom],
  );
}
