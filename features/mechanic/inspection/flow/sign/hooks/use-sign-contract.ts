"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import {
  signContract,
  startInspection,
  type ContractType,
} from "@/entities/mechanic/inspection/flow";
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

        // Acceptance act → auto-start → pult.
        // После 200 от /contracts/sign для `appendix_7_1` сразу дёргаем
        // POST /start: подпись акта приёма-передачи и начало осмотра
        // идут одним шагом, без отдельного «Начать осмотр».
        //
        // После успешного /start (status=IN_USE) уводим механика на
        // `/mechanic/inspection/{id}` — это статус-роутер, который
        // покажет пульт. Раньше степпер сразу показывал
        // `photos.after.selfie`; теперь after-фото — отдельный заход в
        // /flow с пульта.
        //
        // Если /start вернёт 400/409 (фото before не докручены и т.п.)
        // — глотаем ошибку: подпись акта уже сохранена (fresh), а
        // степпер ведёт дальше по новому next_step. Редирект не
        // делаем — механик остаётся в текущем шаге.
        if (contractType === "appendix_7_1") {
          try {
            const started = await startInspection(rentalId);
            dispatch(setInspectionState(started));
            if (started.status === "IN_USE") {
              router.push(`/mechanic/inspection/${rentalId}`);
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
