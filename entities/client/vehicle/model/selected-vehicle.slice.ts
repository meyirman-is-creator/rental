import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { Car } from "./types";

interface SelectedVehicleState {
  selectedCar: Car | null;
  searchQuery: string;
}

const initialState: SelectedVehicleState = {
  selectedCar: null,
  searchQuery: "",
};

const selectedVehicleSlice = createSlice({
  name: "selectedVehicle",
  initialState,
  reducers: {
    setSelectedCar: (state, action: PayloadAction<Car | null>) => {
      state.selectedCar = action.payload;
    },
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
    },
    resetMapState: (state) => {
      state.selectedCar = null;
      state.searchQuery = "";
    },
    syncSelectedCar: (state, action: PayloadAction<Car[]>) => {
      if (!state.selectedCar) return;
      const updated = action.payload.find(
        (c) => c.id === state.selectedCar!.id,
      );
      if (updated) {
        state.selectedCar = updated;
      } else {
        state.selectedCar = null;
      }
    },
  },
});

export const { setSelectedCar, setSearchQuery, resetMapState, syncSelectedCar } =
  selectedVehicleSlice.actions;

export default selectedVehicleSlice.reducer;
