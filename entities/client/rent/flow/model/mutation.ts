"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { setRentError, setRentPending, setRentState } from "./rent.slice";
import type { RentalState } from "./types";

export interface RentMutationOptions<Args, Result extends RentalState = RentalState> {
  /** Собственно вызов API. Замкнут на rentalId в consumer'е. */
  mutate: (args: Args) => Promise<Result>;
  /** Фолбэк-сообщение об ошибке, если e не Error. */
  errorTag: string;
  /**
   * Побочный эффект после успеха: `invalidateRentOverview`, `fetchMe`,
   * навигация и т.п. Ошибки внутри onSuccess не откатывают state.
   */
  onSuccess?: (fresh: Result) => void | Promise<void>;
}

// Для void-мутаций (`ackRentGuide`, `startReturn`) даём вызвать `.run()`
// без аргумента; для остальных — строго требуем args.
type RunFn<Args, Result> = [Args] extends [void]
  ? () => Promise<Result>
  : (args: Args) => Promise<Result>;

export interface RentMutationResult<Args, Result extends RentalState = RentalState> {
  run: RunFn<Args, Result>;
  pending: boolean;
  error: string | null;
}

/**
 * Общая обёртка над мутирующими rent-эндпоинтами. Синхронизирует локальный
 * `pending/error` с Redux-slice'ом (`setRentPending / setRentState / setRentError`).
 * Заменяет ручной boilerplate в 6 хуках (cancel, sign-contract, ack-guide,
 * complete, start-return, extend).
 *
 * `mutate` и `onSuccess` захватываются через ref — consumer'у не нужно
 * оборачивать их в useCallback.
 */
export function useRentMutation<
  Args = void,
  Result extends RentalState = RentalState,
>(
  rentalId: string,
  opts: RentMutationOptions<Args, Result>,
): RentMutationResult<Args, Result> {
  const dispatch = useDispatch();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const mutateRef = useRef(opts.mutate);
  const onSuccessRef = useRef(opts.onSuccess);
  const errorTagRef = useRef(opts.errorTag);
  useEffect(() => {
    mutateRef.current = opts.mutate;
    onSuccessRef.current = opts.onSuccess;
    errorTagRef.current = opts.errorTag;
  });

  const run = useCallback(
    async (args: Args): Promise<Result> => {
      setPending(true);
      setError(null);
      dispatch(setRentPending({ rentalId, pending: true }));
      try {
        const fresh = await mutateRef.current(args);
        dispatch(setRentState({ rentalId, data: fresh }));
        if (onSuccessRef.current) await onSuccessRef.current(fresh);
        return fresh;
      } catch (e) {
        const msg = e instanceof Error ? e.message : errorTagRef.current;
        setError(msg);
        dispatch(setRentError({ rentalId, error: msg }));
        throw e;
      } finally {
        setPending(false);
        dispatch(setRentPending({ rentalId, pending: false }));
      }
    },
    [rentalId, dispatch],
  );

  return { run: run as RunFn<Args, Result>, pending, error };
}
