"use client";

import { useEffect, useState } from "react";
import { useAppDispatch } from "@/shared/lib/hooks";
import { fetchMechanicFleet } from "../api/get-fleet";
import { connectMechanicFleet } from "../api/fleet-socket";
import {
  setFleetSnapshot,
  setFleetConnected,
  setFleetLastUpdated,
} from "../model/fleet.slice";

export type FleetPhase = "loading" | "ready" | "error";

export function useMechanicFleet(): {
  phase: FleetPhase;
  retry: () => void;
} {
  const dispatch = useAppDispatch();
  const [phase, setPhase] = useState<FleetPhase>("loading");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const ac = new AbortController();
    let socket: { close: () => void } | null = null;
    let cancelled = false;

    (async () => {
      try {
        const snapshot = await fetchMechanicFleet(ac.signal);
        if (cancelled) return;
        dispatch(setFleetSnapshot(snapshot));
        dispatch(setFleetLastUpdated(new Date().toISOString()));
        setPhase("ready");

        socket = connectMechanicFleet({
          onSnapshot: (snap, ts) => {
            if (cancelled) return;
            dispatch(setFleetSnapshot(snap));
            dispatch(setFleetLastUpdated(ts));
          },
          onStatus: (status) => {
            if (cancelled) return;
            dispatch(setFleetConnected(status === "open"));
          },
        });
      } catch (e) {
        if (cancelled) return;
        const isAbort = e instanceof DOMException && e.name === "AbortError";
        if (!isAbort) setPhase("error");
      }
    })();

    return () => {
      cancelled = true;
      ac.abort();
      socket?.close();
      dispatch(setFleetConnected(false));
    };
  }, [dispatch, attempt]);

  return {
    phase,
    retry: () => {
      setPhase("loading");
      setAttempt((n) => n + 1);
    },
  };
}
