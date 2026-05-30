"use client";

import { useMemo } from "react";
import { useAppSelector } from "@/shared/lib/hooks";
import type { FleetVehicle } from "../model/types";
import { selectFleetVehicleById } from "../model/fleet.selectors";

export function useFleetVehicle(id: string | null): FleetVehicle | null {
  const selector = useMemo(() => selectFleetVehicleById(id), [id]);
  return useAppSelector(selector);
}
