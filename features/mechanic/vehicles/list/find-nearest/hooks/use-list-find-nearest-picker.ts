"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { useAppDispatch, useAppSelector } from "@/shared/lib/hooks";
import {
  selectFleetVehicles,
  setSelectedMechanicVehicleId,
  getNearestVehicle,
} from "@/entities/mechanic/vehicle";
import type { VehiclesFilter } from "@/features/mechanic/vehicles/list/filter";
import { pickCandidates } from "../model/pick-candidates";
import type { FindStatus } from "../model/candidate-status";

function statusToFilter(status: FindStatus): VehiclesFilter {
  if (status === "inspection") return "inspection";
  if (status === "rental") return "rental";
  return "free";
}

function askGeolocation(): Promise<[number, number]> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !("geolocation" in navigator)) {
      reject(new Error("unavailable"));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve([pos.coords.longitude, pos.coords.latitude]),
      (err) => reject(new Error(err.message || "geo")),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 30000 },
    );
  });
}

export function useListFindNearestPicker(
  setFilter: (next: VehiclesFilter) => void,
) {
  const [isOpen, setOpen] = useState(false);
  const vehicles = useAppSelector(selectFleetVehicles);
  const dispatch = useAppDispatch();
  const router = useRouter();

  const open = useCallback(() => setOpen(true), []);
  const close = useCallback(() => setOpen(false), []);

  const search = useCallback(
    async (status: FindStatus) => {
      setFilter(statusToFilter(status));
      setOpen(false);

      const candidates = pickCandidates(vehicles, status);
      if (candidates.length === 0) return;

      let client: [number, number];
      try {
        client = await askGeolocation();
      } catch {
        return;
      }
      try {
        const { ranked } = await getNearestVehicle(
          client,
          candidates,
          "driving-traffic",
        );
        if (ranked.length === 0) return;
        const nearestId = ranked[0].id;
        dispatch(setSelectedMechanicVehicleId(nearestId));
        const params = new URLSearchParams({
          vehicle: nearestId,
          action: "draw-route",
        });
        router.push(`/mechanic/vehicles/map?${params.toString()}`);
      } catch {
        // тихо игнорируем — фильтр уже выставлен
      }
    },
    [vehicles, dispatch, router, setFilter],
  );

  return { isOpen, open, close, search };
}
