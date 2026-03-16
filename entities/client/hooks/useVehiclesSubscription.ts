"use client";

import { useEffect, useRef, useCallback } from "react";
import { useAppDispatch } from "@/shared/lib/hooks";
import { getWsClient, destroyWsClient } from "../lib/ws-client";
import { VEHICLES_LIST_SUBSCRIPTION } from "../api/vehicles-subscription";
import { fetchAvailableVehicles } from "../api/vehicles-fallback";
import {
  setVehicles,
  mergeVehicles,
  setConnected,
  setLastUpdated,
} from "../model/vehiclesSlice";
import { syncSelectedCar } from "@/page-layers/client-map/model/clientMapSlice";
import type { AppDispatch, RootState } from "@/shared/lib/store";
import { mapVehicleToCar } from "../lib/mapVehicleToCar";
import { loadMockVehicles } from "../api/vehicles-mock";

const MAX_BACKOFF = 30_000;
const BASE_DELAY = 2_000;

export function useVehiclesSubscription() {
  const dispatch = useAppDispatch();
  const retriesRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const unsubRef = useRef<(() => void) | null>(null);
  const mountedRef = useRef(true);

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
      /* API unreachable — fall through to mock data */
    }
    if (mountedRef.current) {
      const mockCars = loadMockVehicles();
      dispatch(setVehicles(mockCars));
      dispatch(setLastUpdated(null));
      dispatch(setConnected(true));
      dispatch(syncSelectedCar(mockCars));
    }
  }, [dispatch]);

  const syncSelectedFromStore = useCallback(() => {
    dispatch((d: AppDispatch, getState: () => RootState) => {
      const cars = getState().vehicles.vehicles;
      d(syncSelectedCar(cars));
    });
  }, [dispatch]);

  const scheduleReconnect = useCallback(() => {
    if (!mountedRef.current) return;
    const jitter = Math.random() * 1000;
    const delay =
      Math.min(BASE_DELAY * 2 ** retriesRef.current, MAX_BACKOFF) + jitter;
    retriesRef.current += 1;
    timerRef.current = setTimeout(() => connect(), delay);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const connect = useCallback(() => {
    if (!mountedRef.current) return;

    if (unsubRef.current) {
      unsubRef.current();
      unsubRef.current = null;
    }
    destroyWsClient();

    const client = getWsClient();

    const cleanup = client.subscribe(
      { query: VEHICLES_LIST_SUBSCRIPTION },
      {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        next(value: any) {
          const update = value.data?.onVehiclesListUpdate;
          if (!update?.vehicles) return;
          const cars = update.vehicles.map(mapVehicleToCar);
          dispatch(mergeVehicles(cars));
          dispatch(setLastUpdated(update.timestamp ?? null));
          dispatch(setConnected(true));
          syncSelectedFromStore();
          retriesRef.current = 0;
        },
        error() {
          dispatch(setConnected(false));
          scheduleReconnect();
        },
        complete() {
          dispatch(setConnected(false));
          scheduleReconnect();
        },
      },
    );

    unsubRef.current = cleanup;
    dispatch(setConnected(true));
  }, [dispatch, syncSelectedFromStore, scheduleReconnect]);

  useEffect(() => {
    mountedRef.current = true;
    loadFallback();
    connect();

    return () => {
      mountedRef.current = false;
      if (timerRef.current) clearTimeout(timerRef.current);
      if (unsubRef.current) unsubRef.current();
      destroyWsClient();
      dispatch(setConnected(false));
    };
  }, [connect, loadFallback, dispatch]);
}
