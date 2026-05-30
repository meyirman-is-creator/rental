import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { FleetSnapshot, FleetVehicle, ViewerRole } from "./types";

interface FleetState {
  vehiclesById: Record<string, FleetVehicle>;
  orderIds: string[];
  total: number;
  viewerRole: ViewerRole | null;
  isConnected: boolean;
  lastUpdated: string | null;
}

const initialState: FleetState = {
  vehiclesById: {},
  orderIds: [],
  total: 0,
  viewerRole: null,
  isConnected: false,
  lastUpdated: null,
};

const fleetSlice = createSlice({
  name: "mechanicFleet",
  initialState,
  reducers: {
    setFleetSnapshot(state, action: PayloadAction<FleetSnapshot>) {
      const { vehicles, total, viewerRole } = action.payload;
      const byId: Record<string, FleetVehicle> = {};
      const order: string[] = [];
      for (const v of vehicles) {
        byId[v.id] = v;
        order.push(v.id);
      }
      state.vehiclesById = byId;
      state.orderIds = order;
      state.total = total;
      state.viewerRole = viewerRole;
    },
    setFleetConnected(state, action: PayloadAction<boolean>) {
      state.isConnected = action.payload;
    },
    setFleetLastUpdated(state, action: PayloadAction<string | null>) {
      state.lastUpdated = action.payload;
    },
    clearFleet(state) {
      state.vehiclesById = {};
      state.orderIds = [];
      state.total = 0;
    },
  },
});

export const {
  setFleetSnapshot,
  setFleetConnected,
  setFleetLastUpdated,
  clearFleet,
} = fleetSlice.actions;

export default fleetSlice.reducer;
