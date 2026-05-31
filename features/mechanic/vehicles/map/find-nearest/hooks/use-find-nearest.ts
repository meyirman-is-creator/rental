"use client";

import { useCallback, useRef, useState } from "react";
import {
  getDirections,
  getNearestVehicle,
  type DirectionsResult,
  type FleetVehicle,
  type RankedVehicle,
} from "@/entities/mechanic/vehicle";
import { pickCandidates } from "../model/pick-candidates";
import type { FindStatus } from "../model/candidate-status";

export type FindNearestState =
  | { stage: "idle" }
  | { stage: "picking" }
  | { stage: "locating" }
  | { stage: "matching" }
  | { stage: "routing"; nearest: RankedVehicle; client: [number, number] }
  | {
      stage: "ready";
      nearest: RankedVehicle;
      client: [number, number];
      route: DirectionsResult;
    }
  | { stage: "error"; kind: "geo" | "empty" | "network"; message?: string };

export function useFindNearest(vehicles: FleetVehicle[]) {
  const [state, setState] = useState<FindNearestState>({ stage: "idle" });
  const abortRef = useRef<AbortController | null>(null);

  const open = useCallback(() => {
    setState({ stage: "picking" });
  }, []);

  const cancel = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setState({ stage: "idle" });
  }, []);

  const reset = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setState({ stage: "idle" });
  }, []);

  // Геолокацию запускаем здесь промисом, чтобы держать последовательность.
  const askGeolocation = useCallback(
    () =>
      new Promise<[number, number]>((resolve, reject) => {
        if (typeof window === "undefined" || !("geolocation" in navigator)) {
          reject(new Error("unavailable"));
          return;
        }
        navigator.geolocation.getCurrentPosition(
          (pos) => resolve([pos.coords.longitude, pos.coords.latitude]),
          (err) => {
            if (err.code === err.PERMISSION_DENIED) {
              reject(new Error("denied"));
              return;
            }
            reject(new Error(err.message || "geo error"));
          },
          { enableHighAccuracy: true, timeout: 15000, maximumAge: 30000 },
        );
      }),
    [],
  );

  const search = useCallback(
    async (status: FindStatus) => {
      // Сбрасываем предыдущий запрос, если был
      abortRef.current?.abort();
      const ctrl = new AbortController();
      abortRef.current = ctrl;

      const candidates = pickCandidates(vehicles, status);
      if (candidates.length === 0) {
        setState({ stage: "error", kind: "empty" });
        return;
      }

      setState({ stage: "locating" });
      let client: [number, number];
      try {
        client = await askGeolocation();
      } catch (e) {
        const msg = e instanceof Error ? e.message : "geo";
        setState({ stage: "error", kind: "geo", message: msg });
        return;
      }
      if (ctrl.signal.aborted) return;

      setState({ stage: "matching" });
      let nearest: RankedVehicle;
      try {
        const { ranked } = await getNearestVehicle(
          client,
          candidates,
          "driving-traffic",
          ctrl.signal,
        );
        if (ranked.length === 0) {
          setState({ stage: "error", kind: "empty" });
          return;
        }
        nearest = ranked[0];
      } catch (e) {
        if (e instanceof DOMException && e.name === "AbortError") return;
        const msg = e instanceof Error ? e.message : "network";
        setState({ stage: "error", kind: "network", message: msg });
        return;
      }
      if (ctrl.signal.aborted) return;

      setState({ stage: "routing", nearest, client });
      try {
        const route = await getDirections(
          client,
          nearest.coord,
          "driving-traffic",
          ctrl.signal,
        );
        if (ctrl.signal.aborted) return;
        setState({ stage: "ready", nearest, client, route });
      } catch (e) {
        if (e instanceof DOMException && e.name === "AbortError") return;
        const msg = e instanceof Error ? e.message : "network";
        setState({ stage: "error", kind: "network", message: msg });
      }
    },
    [vehicles, askGeolocation],
  );

  return { state, open, cancel, reset, search };
}
