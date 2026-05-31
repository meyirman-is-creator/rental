"use client";

import { useCallback, useRef, useState } from "react";
import {
  getDirections,
  type DirectionsResult,
} from "@/entities/mechanic/vehicle";

export type DrawRouteState =
  | { stage: "idle" }
  | { stage: "locating" }
  | { stage: "routing"; client: [number, number] }
  | {
      stage: "ready";
      client: [number, number];
      car: [number, number];
      route: DirectionsResult;
    }
  | { stage: "error"; kind: "geo" | "network"; message?: string };

function askGeolocation(): Promise<[number, number]> {
  return new Promise((resolve, reject) => {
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
  });
}

export function useDrawRoute() {
  const [state, setState] = useState<DrawRouteState>({ stage: "idle" });
  const abortRef = useRef<AbortController | null>(null);

  const reset = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setState({ stage: "idle" });
  }, []);

  const start = useCallback(async (car: [number, number]) => {
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;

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

    setState({ stage: "routing", client });
    try {
      const route = await getDirections(
        client,
        car,
        "driving-traffic",
        ctrl.signal,
      );
      if (ctrl.signal.aborted) return;
      setState({ stage: "ready", client, car, route });
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return;
      const msg = e instanceof Error ? e.message : "network";
      setState({ stage: "error", kind: "network", message: msg });
    }
  }, []);

  return { state, start, reset };
}
