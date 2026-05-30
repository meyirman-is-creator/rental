import { createSelector } from "@reduxjs/toolkit";
import type { RootState } from "@/shared/lib/store";
import type { FleetVehicle } from "./types";
import { vehicleBucket } from "../lib/vehicle-status-bucket";

const selectFleetState = (state: RootState) => state.mechanicFleet;

const selectVehiclesById = (state: RootState) =>
  state.mechanicFleet.vehiclesById;
const selectOrderIds = (state: RootState) => state.mechanicFleet.orderIds;

export const selectFleetVehicles = createSelector(
  [selectVehiclesById, selectOrderIds],
  (byId, orderIds): FleetVehicle[] => {
    const result: FleetVehicle[] = [];
    for (const id of orderIds) {
      const v = byId[id];
      if (v) result.push(v);
    }
    return result;
  },
);

export const selectFleetVehicleById = (id: string | null) =>
  createSelector([selectVehiclesById], (byId): FleetVehicle | null => {
    if (!id) return null;
    return byId[id] ?? null;
  });

export const selectFleetInspectionGroup = createSelector(
  [selectFleetVehicles],
  (vehicles) => vehicles.filter((v) => vehicleBucket(v) === "inspection"),
);

export const selectFleetDeliveryGroup = createSelector(
  [selectFleetVehicles],
  (vehicles) => vehicles.filter((v) => vehicleBucket(v) === "delivery"),
);

export const selectFleetRentalGroup = createSelector(
  [selectFleetVehicles],
  (vehicles) => vehicles.filter((v) => vehicleBucket(v) === "rental"),
);

export const selectFleetFreeGroup = createSelector(
  [selectFleetVehicles],
  (vehicles) => vehicles.filter((v) => vehicleBucket(v) === "free"),
);

export const selectFleetTotal = (state: RootState) =>
  state.mechanicFleet.total;

export const selectFleetViewerRole = (state: RootState) =>
  state.mechanicFleet.viewerRole;

export const selectFleetIsConnected = (state: RootState) =>
  state.mechanicFleet.isConnected;

export const selectFleetLastUpdated = (state: RootState) =>
  state.mechanicFleet.lastUpdated;

export const selectFleetHasInspectionPending = createSelector(
  [selectFleetVehicles],
  (vehicles) => vehicles.some((v) => v.underInspection),
);

export const selectFleetHasDelivery = createSelector(
  [selectFleetDeliveryGroup],
  (vehicles) => vehicles.length > 0,
);

// re-export for internal use
export { selectFleetState };
