"use client";

import { useCallback } from "react";
import { useAppDispatch } from "@/shared/lib/hooks";
import { clearSelectedMechanicVehicle } from "@/entities/mechanic/vehicle";

export function useCloseSelectedVehicle() {
  const dispatch = useAppDispatch();
  return useCallback(() => {
    dispatch(clearSelectedMechanicVehicle());
  }, [dispatch]);
}
