import type { RootState } from "@/shared/lib/store";

export const selectRental = (state: RootState) => state.rental.rental;
export const selectRentalStage = (state: RootState) =>
  state.rental.rental?.stage ?? null;
export const selectRentalLoading = (state: RootState) => state.rental.loading;
export const selectRentalError = (state: RootState) => state.rental.error;
export const selectRentalBalance = (state: RootState) =>
  state.rental.rental?.balance ?? 0;
export const selectRentalCarId = (state: RootState) =>
  state.rental.rental?.carId ?? null;

export const selectRentalSelectedTariff = (state: RootState) =>
  state.rental.rental?.selectedTariff ?? "minute";
