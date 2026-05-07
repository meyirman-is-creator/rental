import type { RootState } from "@/shared/lib/store";

export const selectInspections = (state: RootState) =>
  state.mechanicInspections.items;

export const selectInspectionsConnected = (state: RootState) =>
  state.mechanicInspections.isConnected;
