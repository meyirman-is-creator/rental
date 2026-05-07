"use client";

import { useCallback, useEffect, useRef } from "react";
import { useAppDispatch } from "@/shared/lib/hooks";
import { fetchMechanicCars } from "../api/get-cars";
import {
  setMechanicCars,
  setMechanicCarsConnected,
  setMechanicCarsLastUpdated,
} from "../model/cars.slice";

const POLL_MS = 20_000;

export function useMechanicCarsSubscription() {
  const dispatch = useAppDispatch();
  const mountedRef = useRef(true);

  const refresh = useCallback(async () => {
    try {
      const cars = await fetchMechanicCars();
      if (!mountedRef.current) return;
      dispatch(setMechanicCars(cars));
      dispatch(setMechanicCarsLastUpdated(new Date().toISOString()));
      dispatch(setMechanicCarsConnected(true));
    } catch {
      if (mountedRef.current) dispatch(setMechanicCarsConnected(false));
    }
  }, [dispatch]);

  useEffect(() => {
    mountedRef.current = true;
    void refresh();
    const timer = setInterval(() => void refresh(), POLL_MS);
    return () => {
      mountedRef.current = false;
      clearInterval(timer);
      dispatch(setMechanicCarsConnected(false));
    };
  }, [refresh, dispatch]);
}
