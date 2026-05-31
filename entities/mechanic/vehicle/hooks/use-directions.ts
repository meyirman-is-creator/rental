"use client";

import { useEffect, useState } from "react";
import { getDirections } from "../api/get-directions";
import type { DirectionsProfile, DirectionsResult } from "../model/types";

export type DirectionsState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "ready"; data: DirectionsResult }
  | { status: "error"; message: string };

type AsyncResult =
  | { kind: "data"; key: string; data: DirectionsResult }
  | { kind: "error"; key: string; message: string }
  | null;

function makeKey(
  from: [number, number] | null,
  to: [number, number] | null,
  profile: DirectionsProfile,
): string | null {
  if (!from || !to) return null;
  return `${profile}|${from[0]},${from[1]}|${to[0]},${to[1]}`;
}

export function useDirections(
  from: [number, number] | null,
  to: [number, number] | null,
  profile: DirectionsProfile,
) {
  const key = makeKey(from, to, profile);
  const [result, setResult] = useState<AsyncResult>(null);

  useEffect(() => {
    if (!from || !to || !key) return;
    const ctrl = new AbortController();
    getDirections(from, to, profile, ctrl.signal)
      .then((data) => setResult({ kind: "data", key, data }))
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        const message = err instanceof Error ? err.message : "fetch failed";
        setResult({ kind: "error", key, message });
      });
    return () => ctrl.abort();
  }, [key, from, to, profile]);

  if (!key) return { status: "idle" } as DirectionsState;
  if (!result || result.key !== key) {
    return { status: "loading" } as DirectionsState;
  }
  if (result.kind === "data") {
    return { status: "ready", data: result.data } as DirectionsState;
  }
  return { status: "error", message: result.message } as DirectionsState;
}
