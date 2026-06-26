"use client";

import { useCallback, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { postAcceptInspection } from "@/entities/mechanic/inspection/flow";
import { fetchMe } from "@/entities/auth/session";
import { useAppDispatch } from "@/shared/lib/hooks";
import { setInspectionState } from "@/entities/mechanic/inspection/flow";
import { useRefreshFleet } from "../../refresh";

// Принять машину на осмотр и сразу уехать в pipeline-экран.
// Поверх POST /api/v2/mechanic-inspections/accept:
//  - идемпотентно для того же механика (повтор 200, тот же rental_id);
//  - 409, если машина занята другим механиком — выводим в state.error.
export type AcceptInspectionState =
  | { stage: "idle" }
  | { stage: "sending"; carId: string }
  | { stage: "ok"; carId: string; rentalId: string | null }
  | { stage: "error"; carId: string; message: string };

export function useAcceptInspection() {
  const [state, setState] = useState<AcceptInspectionState>({ stage: "idle" });
  const abortRef = useRef<AbortController | null>(null);
  const { refresh } = useRefreshFleet();
  const router = useRouter();
  const dispatch = useAppDispatch();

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
        const fresh = await postAcceptInspection({ car_id: carId });
        if (ctrl.signal.aborted) return;
        // Кладём свежий InspectionState в slice, чтобы экран осмотра
        // открылся уже с готовым состоянием (без отдельного GET /state).
        dispatch(setInspectionState(fresh));
        setState({ stage: "ok", carId, rentalId: fresh.rental_id });

        // Параллельно обновляем:
        //  1) fleet (refresh) — список машин на /list и /map.
        //  2) /user/me через fetchMe — Redux user.activeInspection
        //     становится свежим (id новой инспекции). Без этого
        //     `MechanicBottomNav` продолжает показывать «нет активного
        //     осмотра» (или прошлый осмотр) до ручного refresh.
        //     `meCacheSyncMiddleware` на `fetchMe.fulfilled` сам
        //     перепишет cookie `azv_me_cache` — middleware и SSR на
        //     следующих переходах тоже увидят актуального user'а.
        await Promise.all([refresh(), dispatch(fetchMe())]);

        if (fresh.rental_id) {
          router.push(`/mechanic/inspection/${fresh.rental_id}`);
        }
      } catch (e) {
        if (e instanceof DOMException && e.name === "AbortError") return;
        const message = e instanceof Error ? e.message : "Failed";
        setState({ stage: "error", carId, message });
      }
    },
    [dispatch, refresh, router],
  );

  return { state, accept, reset };
}
