import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { Car } from "@/shared/types/car";

interface ClientMapState {
  selectedCar: Car | null;
  searchQuery: string;
}

const initialState: ClientMapState = {
  selectedCar: null,
  searchQuery: "",
};

const clientMapSlice = createSlice({
  name: "clientMap",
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
  clientMapSlice.actions;

export default clientMapSlice.reducer;
