"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import {
  signContract,
  startInspection,
  type ContractType,
} from "@/entities/mechanic/inspection/flow";
import { invalidateInspectionOverview } from "@/entities/mechanic/inspection/overview";
import { useAppDispatch } from "@/shared/lib/hooks";
import { setInspectionState } from "@/entities/mechanic/inspection/flow";

export function useSignContract(rentalId: string) {
  const dispatch = useAppDispatch();
  const router = useRouter();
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
        // Подпись любого договора меняет overview-поля: 7_1 → status
        // IN_USE + startedAt, 7_2 → contracts/finalized. Без сброса
        // кэша status-router после router.push увидит залипший
        // PENDING и оставит механика на Overview.
        invalidateInspectionOverview(rentalId);

        // Acceptance act → auto-start → pult.
        // Подпись `appendix_7_1` и старт осмотра идут одним шагом, без
        // отдельной кнопки «Начать осмотр».
        //
        // Бэк в `sign_contract` для appendix_7_1 сам делает auto-start
        // (см. `app/api_v2/mechanic_inspections/operations.py`), поэтому
        // `fresh.status` уже должен быть `"IN_USE"`. Этот случай —
        // основной: сразу редиректим на `/mechanic/inspection/{id}`,
        // там status-router покажет пульт.
        //
        // Fallback: если бэк по какой-то причине не сделал auto-start
        // (legacy / 400 на minimum-photos), дёргаем POST /start вручную.
        // 400/409 на этом пути молча проглатываем — подпись уже
        // сохранена (fresh), и степпер ведёт по обновлённому next_step.
        if (contractType === "appendix_7_1") {
          if (fresh.status === "IN_USE") {
            router.replace(`/mechanic/inspection/${rentalId}`);
            return fresh;
          }
          try {
            const started = await startInspection(rentalId);
            dispatch(setInspectionState(started));
            invalidateInspectionOverview(rentalId);
            if (started.status === "IN_USE") {
              router.replace(`/mechanic/inspection/${rentalId}`);
            }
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
    [dispatch, rentalId, router],
  );

  return { sign, pending, error };
}
