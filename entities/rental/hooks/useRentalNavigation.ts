"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAppDispatch, useAppSelector } from "@/shared/lib/hooks";
import { selectRental } from "../model/selectors";
import { setRental, setRentalLoading } from "../model/rentalSlice";
import { completeStage } from "../api/rental-api";
import { getRouteForStage } from "../lib/getStageNavigation";

export function useRentalNavigation() {
  const dispatch = useAppDispatch();
  const rental = useAppSelector(selectRental);
  const router = useRouter();

  const goToNextStage = useCallback(async () => {
    if (!rental) return;

    dispatch(setRentalLoading(true));
    const updated = await completeStage(rental);
    dispatch(setRental(updated));
    router.push(getRouteForStage(updated.stage));
  }, [rental, dispatch, router]);

  return { goToNextStage, rental };
}
