"use client";

import { fetchMe } from "@/entities/auth/session";
import { useAppDispatch } from "@/shared/lib/hooks";
import { invalidateRentOverview } from "@/entities/client/rent/overview";
import { completeRental, useRentMutation } from "@/entities/client/rent/flow";

// POST /api/v2/rent/{id}/complete — финал. Деньги уже зафиксированы на
// подпись 7_2; здесь только rating/comment + переход в COMPLETED.
export function useCompleteRent(rentalId: string) {
  const appDispatch = useAppDispatch();

  return useRentMutation<{ rating?: number; comment?: string } | undefined>(
    rentalId,
    {
      mutate: (payload) => completeRental(rentalId, payload ?? {}),
      errorTag: "complete_failed",
      onSuccess: async () => {
        // Аренда закрыта — старый overview больше не релевантен.
        invalidateRentOverview(rentalId);
        // Перезагружаем /user/me — Redux user обновится: activeRental: null.
        // Критично для ClientBottomNav, который читает user.activeRental
        // напрямую и без рефреша продолжает показывать закрытую аренду
        // как активную. meCacheSyncMiddleware на fetchMe.fulfilled сам
        // перепишет cookie azv_me_cache.
        await appDispatch(fetchMe());
      },
    },
  );
}
