"use client";

import { useCallback, useState } from "react";
import { useDispatch } from "react-redux";
import {
  sendRentCommand,
  type RentCommand,
  type RentTelemetry,
} from "@/entities/client/rent/drive";
import {
  setRentError,
  setRentPending,
  setRentState,
} from "@/entities/client/rent/flow";

// Пульт клиента в фазе езды. Только open_locks/close_locks (give/take key
// блокируется бэком — забирается автомат на границах фото-шагов).
//
// Оптимистичный state: при клике сразу переключаем UI; при ошибке
// откатываем. Источник правды — `telemetry.central_locks_locked` на
// следующем поллинговом тике.
export function useKeyRemote(rentalId: string, telemetry: RentTelemetry | null) {
  const dispatch = useDispatch();
  const [optimisticLocked, setOptimisticLocked] = useState<boolean | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const realLocked = telemetry?.central_locks_locked ?? null;
  const locked = optimisticLocked ?? realLocked;

  // Если телеметрия пришла позже клика и совпала с оптимистичным
  // ожиданием, сбрасываем optimistic.
  if (
    optimisticLocked !== null &&
    realLocked !== null &&
    realLocked === optimisticLocked
  ) {
    setTimeout(() => setOptimisticLocked(null), 0);
  }

  const send = useCallback(
    async (command: RentCommand) => {
      const previous = optimisticLocked;
      const optimisticNext =
        command === "close_locks"
          ? true
          : command === "open_locks"
            ? false
            : optimisticLocked;
      setOptimisticLocked(optimisticNext);
      setPending(true);
      setError(null);
      dispatch(setRentPending({ rentalId, pending: true }));
      try {
        const fresh = await sendRentCommand(rentalId, command);
        dispatch(setRentState({ rentalId, data: fresh }));
        return fresh;
      } catch (e) {
        setOptimisticLocked(previous);
        const msg = e instanceof Error ? e.message : "command_failed";
        setError(msg);
        dispatch(setRentError({ rentalId, error: msg }));
        throw e;
      } finally {
        setPending(false);
        dispatch(setRentPending({ rentalId, pending: false }));
      }
    },
    [rentalId, dispatch, optimisticLocked],
  );

  return {
    locked,
    open: () => send("open_locks"),
    close: () => send("close_locks"),
    pending,
    error,
  };
}
