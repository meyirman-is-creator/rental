"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type GeoCoord = [number, number];

export type GeolocationState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "ready"; coords: GeoCoord }
  | { status: "denied" }
  | { status: "unavailable" }
  | { status: "error"; message: string };

function runGeolocation(setState: (s: GeolocationState) => void) {
  if (typeof window === "undefined" || !("geolocation" in navigator)) {
    setState({ status: "unavailable" });
    return;
  }
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      setState({
        status: "ready",
        coords: [pos.coords.longitude, pos.coords.latitude],
      });
    },
    (err) => {
      if (err.code === err.PERMISSION_DENIED) {
        setState({ status: "denied" });
        return;
      }
      setState({
        status: "error",
        message: err.message || "geolocation error",
      });
    },
    { enableHighAccuracy: true, timeout: 15000, maximumAge: 30000 },
  );
}

export function useClientGeolocation(autoRequest = true) {
  const [state, setState] = useState<GeolocationState>(() =>
    autoRequest ? { status: "loading" } : { status: "idle" },
  );

  const request = useCallback(() => {
    setState({ status: "loading" });
    runGeolocation(setState);
  }, []);

  const requestedRef = useRef(false);
  useEffect(() => {
    if (!autoRequest || requestedRef.current) return;
    requestedRef.current = true;
    // Defer to microtask so setState happens from a callback, not synchronously.
    Promise.resolve().then(() => runGeolocation(setState));
  }, [autoRequest]);

  return { state, request };
}
