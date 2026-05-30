import { createSelector } from "@reduxjs/toolkit";
import type { RootState } from "@/shared/lib/store";
import type { FleetVehicle } from "./types";

export const selectSelectedMechanicVehicleId = (state: RootState) =>
  state.selectedMechanicVehicle.selectedId;

const selectVehiclesById = (state: RootState) =>
  state.mechanicFleet.vehiclesById;

export const selectSelectedMechanicVehicle = createSelector(
  [selectSelectedMechanicVehicleId, selectVehiclesById],
  (id, byId): FleetVehicle | null => {
    if (!id) return null;
    return byId[id] ?? null;
  },
);
