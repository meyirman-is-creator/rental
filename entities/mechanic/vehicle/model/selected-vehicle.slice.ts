import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

interface SelectedMechanicVehicleState {
  selectedId: string | null;
}

const initialState: SelectedMechanicVehicleState = {
  selectedId: null,
};

const selectedMechanicVehicleSlice = createSlice({
  name: "selectedMechanicVehicle",
  initialState,
  reducers: {
    setSelectedMechanicVehicleId(state, action: PayloadAction<string | null>) {
      state.selectedId = action.payload;
    },
    clearSelectedMechanicVehicle(state) {
      state.selectedId = null;
    },
  },
});

export const {
  setSelectedMechanicVehicleId,
  clearSelectedMechanicVehicle,
} = selectedMechanicVehicleSlice.actions;

export default selectedMechanicVehicleSlice.reducer;
