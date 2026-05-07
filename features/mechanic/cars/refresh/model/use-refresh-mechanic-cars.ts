"use client";

import { useCallback, useState } from "react";
import { useAppDispatch } from "@/shared/lib/hooks";
import {
  fetchMechanicCars,
  setMechanicCars,
  setMechanicCarsConnected,
  setMechanicCarsLastUpdated,
} from "@/entities/mechanic/car";

export function useRefreshMechanicCars() {
  const dispatch = useAppDispatch();
  const [pending, setPending] = useState(false);

  const refresh = useCallback(async () => {
    setPending(true);
    try {
      const cars = await fetchMechanicCars();
      dispatch(setMechanicCars(cars));
      dispatch(setMechanicCarsLastUpdated(new Date().toISOString()));
      dispatch(setMechanicCarsConnected(true));
      return true;
    } catch {
      dispatch(setMechanicCarsConnected(false));
      return false;
    } finally {
      setPending(false);
    }
  }, [dispatch]);

  return { refresh, pending };
}
