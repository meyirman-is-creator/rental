import type { RootState } from "@/shared/lib/store";

export const selectDeliveryItems = (state: RootState) =>
  state.mechanicDelivery.items;

export const selectDeliveryHasItems = (state: RootState) =>
  state.mechanicDelivery.items.length > 0;

export const selectDeliveryConnected = (state: RootState) =>
  state.mechanicDelivery.isConnected;

export const selectDeliveryLastUpdated = (state: RootState) =>
  state.mechanicDelivery.lastUpdated;
