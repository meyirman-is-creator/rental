import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { DeliveryItem } from "./types";

interface DeliveryState {
  items: DeliveryItem[];
  isConnected: boolean;
  lastUpdated: string | null;
}

const initialState: DeliveryState = {
  items: [],
  isConnected: false,
  lastUpdated: null,
};

const deliverySlice = createSlice({
  name: "mechanicDelivery",
  initialState,
  reducers: {
    setDeliveryItems(state, action: PayloadAction<DeliveryItem[]>) {
      state.items = action.payload;
    },
    setDeliveryConnected(state, action: PayloadAction<boolean>) {
      state.isConnected = action.payload;
    },
    setDeliveryLastUpdated(state, action: PayloadAction<string | null>) {
      state.lastUpdated = action.payload;
    },
  },
});

export const {
  setDeliveryItems,
  setDeliveryConnected,
  setDeliveryLastUpdated,
} = deliverySlice.actions;

export default deliverySlice.reducer;
