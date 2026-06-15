import type { RootState } from "@/shared/lib/store";

export const selectInspectionState =
  (rentalId: string) => (state: RootState) =>
    state.mechanicInspectionV2.byId[rentalId] ?? null;

export const selectInspectionPending =
  (rentalId: string) => (state: RootState) =>
    Boolean(state.mechanicInspectionV2.pendingById[rentalId]);

export const selectInspectionError =
  (rentalId: string) => (state: RootState) =>
    state.mechanicInspectionV2.errorById[rentalId] ?? null;
