"use client";

import { useEffect } from "react";
import { useAppSelector } from "@/shared/lib/hooks";
import { selectSelectedMechanicVehicle } from "@/entities/mechanic/vehicle";
import type { MechanicMapViewState } from "@/widgets/mechanic/vehicles/map";

/**
 * Когда selected меняется (после клика в списке или маркере) — центрирует камеру.
 * Срабатывает только при изменении selectedId, не каждый рендер.
 */
export function useFocusSelectedVehicle(
  setViewState: (
    update: (prev: MechanicMapViewState) => MechanicMapViewState,
  ) => void,
  focusZoom: number,
) {
  const selected = useAppSelector(selectSelectedMechanicVehicle);

  useEffect(() => {
    if (!selected) return;
    if (selected.latitude == null || selected.longitude == null) return;
    const lat = selected.latitude;
    const lng = selected.longitude;
    setViewState((prev) => ({
      ...prev,
      latitude: lat,
      longitude: lng,
      zoom: focusZoom,
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected?.id]);
}
