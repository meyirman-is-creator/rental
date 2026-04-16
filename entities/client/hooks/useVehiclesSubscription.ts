"use client";

import { useEffect, useRef, useCallback } from "react";
import { useAppDispatch } from "@/shared/lib/hooks";
import { fetchAvailableVehicles } from "../api/vehicles-fallback";
import {
  setVehicles,
  setConnected,
  setLastUpdated,
} from "../model/vehiclesSlice";
import { syncSelectedCar } from "@/page-layers/client-map/model/clientMapSlice";
import { mapVehicleToCar } from "../lib/mapVehicleToCar";

const POLL_MS = 15_000;

export function useVehiclesSubscription() {
  const dispatch = useAppDispatch();
  const mountedRef = useRef(true);

  const refreshList = useCallback(async () => {
    try {
      const data = await fetchAvailableVehicles();
      if (!mountedRef.current) return;
      if (data.length > 0) {
        const cars = data.map(mapVehicleToCar);
        dispatch(setVehicles(cars));
        dispatch(setLastUpdated(new Date().toISOString()));
        dispatch(setConnected(true));
        dispatch(syncSelectedCar(cars));
      }
    } catch {
      if (mountedRef.current) dispatch(setConnected(false));
    }
  }, [dispatch]);

  const loadFallback = useCallback(async () => {
    try {
      const data = await fetchAvailableVehicles();
      if (mountedRef.current && data.length > 0) {
        const cars = data.map(mapVehicleToCar);
        dispatch(setVehicles(cars));
        dispatch(setLastUpdated(null));
        dispatch(setConnected(true));
        dispatch(syncSelectedCar(cars));
        return;
      }
    } catch {
      /* HTTP fallback failed — do not substitute mock vehicles */
    }
    if (mountedRef.current) {
      dispatch(setVehicles([]));
      dispatch(setLastUpdated(null));
      dispatch(setConnected(false));
    }
  }, [dispatch]);

  useEffect(() => {
    mountedRef.current = true;
    void loadFallback();
    const timer = setInterval(() => void refreshList(), POLL_MS);
    return () => {
      mountedRef.current = false;
      clearInterval(timer);
      dispatch(setConnected(false));
    };
  }, [loadFallback, refreshList, dispatch]);
}
