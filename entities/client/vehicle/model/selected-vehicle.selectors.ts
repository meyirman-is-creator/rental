import type { RootState } from "@/shared/lib/store";

export const selectSelectedCar = (state: RootState) =>
  state.selectedVehicle.selectedCar;
export const selectSearchQuery = (state: RootState) =>
  state.selectedVehicle.searchQuery;
