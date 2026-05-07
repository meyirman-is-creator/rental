import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { MechanicCar } from "./types";

interface MechanicCarsState {
  cars: MechanicCar[];
  isConnected: boolean;
  lastUpdated: string | null;
}

const initialState: MechanicCarsState = {
  cars: [],
  isConnected: false,
  lastUpdated: null,
};

const mechanicCarsSlice = createSlice({
  name: "mechanicCars",
  initialState,
  reducers: {
    setMechanicCars(state, action: PayloadAction<MechanicCar[]>) {
      state.cars = action.payload;
    },
    setMechanicCarsConnected(state, action: PayloadAction<boolean>) {
      state.isConnected = action.payload;
    },
    setMechanicCarsLastUpdated(state, action: PayloadAction<string | null>) {
      state.lastUpdated = action.payload;
    },
  },
});

export const {
  setMechanicCars,
  setMechanicCarsConnected,
  setMechanicCarsLastUpdated,
} = mechanicCarsSlice.actions;

export default mechanicCarsSlice.reducer;
