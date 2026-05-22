"use client";

import { useEffect, useState } from "react";
import { useAppDispatch } from "@/shared/lib/hooks";
import {
  fetchShowcaseCars,
  mapShowcaseItemToBase,
} from "../api/get-showcase-cars";
import { connectCarPositions } from "../api/positions-socket";
import {
  setShowcase,
  applyPositions,
  setConnected,
  setLastUpdated,
} from "../model/vehicles.slice";

export type ShowcasePhase = "loading" | "ready" | "error";

export function useShowcaseWithPositions(collection = "default"): {
  phase: ShowcasePhase;
  retry: () => void;
} {
  const dispatch = useAppDispatch();
  const [phase, setPhase] = useState<ShowcasePhase>("loading");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const ac = new AbortController();
    let socket: { close: () => void } | null = null;
    let cancelled = false;

    setPhase("loading");

    (async () => {
      try {
        const items = await fetchShowcaseCars(collection, ac.signal);
        if (cancelled) return;
        dispatch(setShowcase(items.map(mapShowcaseItemToBase)));
        setPhase("ready");

        socket = connectCarPositions({
          onSnapshot: (cars) => {
            if (cancelled) return;
            dispatch(applyPositions(cars));
            dispatch(setLastUpdated(new Date().toISOString()));
          },
          onStatus: (status) => {
            if (cancelled) return;
            dispatch(setConnected(status === "open"));
          },
        });
      } catch (e) {
        if (cancelled) return;
        const isAbort =
          e instanceof DOMException && e.name === "AbortError";
        if (!isAbort) setPhase("error");
      }
    })();

    return () => {
      cancelled = true;
      ac.abort();
      socket?.close();
      dispatch(setConnected(false));
    };
  }, [collection, dispatch, attempt]);

  return {
    phase,
    retry: () => setAttempt((n) => n + 1),
  };
}
