"use client";

import { useCallback, useState } from "react";
import {
  signContract,
  startInspection,
  type ContractType,
} from "@/entities/mechanic/inspection/flow";
import { useAppDispatch } from "@/shared/lib/hooks";
import { setInspectionState } from "@/entities/mechanic/inspection/flow";

export function useSignContract(rentalId: string) {
  const dispatch = useAppDispatch();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sign = useCallback(
    async (contractType: ContractType) => {
      setPending(true);
      setError(null);
      try {
        const fresh = await signContract(rentalId, {
          contract_type: contractType,
        });
        dispatch(setInspectionState(fresh));

        // Acceptance act → auto-start. После 200 от /contracts/sign для
        // `appendix_7_1` сразу дёргаем POST /start: подпись акта приёма-
        // передачи и начало осмотра выполняются один за другим без
        // отдельного шага «Начать осмотр».
        //
        // Если /start вернёт 400/409 (preconditions не готовы — фото
        // не докручены и т.п.) — глотаем ошибку: подпись акта уже
        // сохранена (fresh), а next_step с бэка покажет, что доделать.
        // Сообщение об ошибке не показываем, чтобы UX не выглядел как
        // «подпись не прошла» — она прошла.
        if (contractType === "appendix_7_1") {
          try {
            const started = await startInspection(rentalId);
            dispatch(setInspectionState(started));
            return started;
          } catch {
            // intentional ignore — см. комментарий выше
          }
        }

        return fresh;
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
        return null;
      } finally {
        setPending(false);
      }
    },
    [dispatch, rentalId],
  );

  return { sign, pending, error };
}
