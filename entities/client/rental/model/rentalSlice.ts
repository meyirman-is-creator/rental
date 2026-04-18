import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { Rental, RentalStage } from "./types";

interface RentalState {
  rental: Rental | null;
  loading: boolean;
  error: string | null;
}

const initialState: RentalState = {
  rental: null,
  loading: false,
  error: null,
};

const rentalSlice = createSlice({
  name: "rental",
  initialState,
  reducers: {
    setRental(state, action: PayloadAction<Rental>) {
      state.rental = action.payload;
      state.loading = false;
      state.error = null;
    },
    setRentalStage(state, action: PayloadAction<RentalStage>) {
      if (state.rental) {
        state.rental.stage = action.payload;
      }
    },
    setRentalLoading(state, action: PayloadAction<boolean>) {
      state.loading = action.payload;
    },
    setRentalError(state, action: PayloadAction<string | null>) {
      state.error = action.payload;
      state.loading = false;
    },
    clearRental(state) {
      state.rental = null;
      state.loading = false;
      state.error = null;
    },
  },
});

export const {
  setRental,
  setRentalStage,
  setRentalLoading,
  setRentalError,
  clearRental,
} = rentalSlice.actions;
export default rentalSlice.reducer;
