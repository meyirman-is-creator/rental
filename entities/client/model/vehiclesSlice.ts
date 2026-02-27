import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { Car } from "@/shared/types/car";

interface VehiclesState {
  vehicles: Car[];
  isConnected: boolean;
  lastUpdated: string | null;
}

const initialState: VehiclesState = {
  vehicles: [],
  isConnected: false,
  lastUpdated: null,
};

const vehiclesSlice = createSlice({
  name: "vehicles",
  initialState,
  reducers: {
    setVehicles(state, action: PayloadAction<Car[]>) {
      state.vehicles = action.payload;
    },
    mergeVehicles(state, action: PayloadAction<Car[]>) {
      const incoming = action.payload;
      const byId = new Map(state.vehicles.map((v) => [v.id, v]));
      for (const car of incoming) {
        byId.set(car.id, car);
      }
      state.vehicles = Array.from(byId.values());
    },
    setConnected(state, action: PayloadAction<boolean>) {
      state.isConnected = action.payload;
    },
    setLastUpdated(state, action: PayloadAction<string | null>) {
      state.lastUpdated = action.payload;
    },
  },
});

export const { setVehicles, mergeVehicles, setConnected, setLastUpdated } =
  vehiclesSlice.actions;
export default vehiclesSlice.reducer;
