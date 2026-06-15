import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { InspectionItem } from "./inspections-slice-types";

interface InspectionsState {
  items: InspectionItem[];
  isConnected: boolean;
  lastUpdated: string | null;
}

const initialState: InspectionsState = {
  items: [],
  isConnected: false,
  lastUpdated: null,
};

const inspectionsSlice = createSlice({
  name: "mechanicInspections",
  initialState,
  reducers: {
    setInspections(state, action: PayloadAction<InspectionItem[]>) {
      state.items = action.payload;
    },
    setInspectionsConnected(state, action: PayloadAction<boolean>) {
      state.isConnected = action.payload;
    },
    setInspectionsLastUpdated(state, action: PayloadAction<string | null>) {
      state.lastUpdated = action.payload;
    },
  },
});

export const {
  setInspections,
  setInspectionsConnected,
  setInspectionsLastUpdated,
} = inspectionsSlice.actions;

export default inspectionsSlice.reducer;
