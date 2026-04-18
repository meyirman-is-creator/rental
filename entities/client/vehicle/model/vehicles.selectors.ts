import type { RootState } from "@/shared/lib/store";

export const selectVehicles = (state: RootState) => state.vehicles.vehicles;
export const selectVehiclesConnected = (state: RootState) =>
  state.vehicles.isConnected;
export const selectVehiclesLastUpdated = (state: RootState) =>
  state.vehicles.lastUpdated;
