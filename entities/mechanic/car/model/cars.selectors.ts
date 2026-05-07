import type { RootState } from "@/shared/lib/store";

export const selectMechanicCars = (state: RootState) =>
  state.mechanicCars.cars;

export const selectMechanicCarsHasInspectionPending = (state: RootState) =>
  state.mechanicCars.cars.some((c) => c.needsInspection);

export const selectMechanicCarsConnected = (state: RootState) =>
  state.mechanicCars.isConnected;

export const selectMechanicCarsLastUpdated = (state: RootState) =>
  state.mechanicCars.lastUpdated;
