"use client";

import { useCallback, useRef, useState } from "react";
import { checkCar } from "@/entities/mechanic/vehicle";
import { useRefreshFleet } from "../../refresh";

export type AcceptInspectionState =
  | { stage: "idle" }
  | { stage: "sending"; carId: string }
  | { stage: "ok"; carId: string; rentalId: string | null }
  | { stage: "error"; carId: string; message: string };

export function useAcceptInspection() {
  const [state, setState] = useState<AcceptInspectionState>({ stage: "idle" });
  const abortRef = useRef<AbortController | null>(null);
  const { refresh } = useRefreshFleet();

  const reset = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setState({ stage: "idle" });
  }, []);

  const accept = useCallback(
    async (carId: string) => {
      abortRef.current?.abort();
      const ctrl = new AbortController();
      abortRef.current = ctrl;

      setState({ stage: "sending", carId });
      try {
        const result = await checkCar(carId, ctrl.signal);
        if (ctrl.signal.aborted) return;
        setState({ stage: "ok", carId, rentalId: result.rentalId });
        await refresh();
      } catch (e) {
        if (e instanceof DOMException && e.name === "AbortError") return;
        const message = e instanceof Error ? e.message : "Failed";
        setState({ stage: "error", carId, message });
      }
    },
    [refresh],
  );

  return { state, accept, reset };
}
