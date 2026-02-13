import { RootState } from "@/shared/lib/store";

export const selectSelectedCar = (state: RootState) =>
  state.clientMap.selectedCar;
export const selectSearchQuery = (state: RootState) =>
  state.clientMap.searchQuery;
