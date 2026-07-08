import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { Car } from "./types";
import type { ShowcaseCarBase, ShowcaseLiveFields } from "./showcase-types";
import type { CarPosition } from "./positions-ws-types";
import { BUCKET_PRIORITY, carStatusBucket } from "../lib/car-status-bucket";

interface VehiclesState {
  vehicles: Car[];
  isConnected: boolean;
  lastUpdated: string | null;
  showcase: {
    baseById: Record<string, ShowcaseCarBase>;
    orderIds: string[];
    liveById: Record<string, ShowcaseLiveFields>;
  };
}

const initialState: VehiclesState = {
  vehicles: [],
  isConnected: false,
  lastUpdated: null,
  showcase: {
    baseById: {},
    orderIds: [],
    liveById: {},
  },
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
    setShowcase(state, action: PayloadAction<ShowcaseCarBase[]>) {
      const sorted = [...action.payload].sort((a, b) => {
        const pa = BUCKET_PRIORITY[carStatusBucket(a.status)];
        const pb = BUCKET_PRIORITY[carStatusBucket(b.status)];
        if (pa !== pb) return pa - pb;
        if (a.is_new !== b.is_new) return a.is_new ? -1 : 1;
        return a.sort_order - b.sort_order;
      });
      const baseById: Record<string, ShowcaseCarBase> = {};
      const orderIds: string[] = [];
      for (const item of sorted) {
        baseById[item.id] = item;
        orderIds.push(item.id);
      }
      state.showcase.baseById = baseById;
      state.showcase.orderIds = orderIds;
    },
    applyPositions(state, action: PayloadAction<CarPosition[]>) {
      const updatedAt = new Date().toISOString();
      for (const p of action.payload) {
        if (!state.showcase.baseById[p.i]) continue;
        const showOnClientMap =
          p.m ?? p.show_on_client_map ?? null;
        const rawFuel = p.f ?? p.fuel_level ?? null;
        const fuelLevel =
          typeof rawFuel === "number" && Number.isFinite(rawFuel)
            ? rawFuel
            : null;
        state.showcase.liveById[p.i] = {
          latitude: p.la,
          longitude: p.lo,
          course: p.c,
          speed: p.s,
          status: p.st,
          rental_deadline: p.d ?? null,
          fuel_level: fuelLevel,
          updatedAt,
          show_on_client_map: showOnClientMap,
        };
      }
    },
    clearShowcaseLive(state) {
      state.showcase.liveById = {};
    },
    /**
     * Обновить `is_subscribed` для одной машины (SCRUM-364). Используется хуком
     * подписки для оптимистичного апдейта — до и после ответа сервера.
     */
    setCarSubscriptionState(
      state,
      action: PayloadAction<{ id: string; is_subscribed: boolean }>,
    ) {
      const base = state.showcase.baseById[action.payload.id];
      if (!base) return;
      base.is_subscribed = action.payload.is_subscribed;
    },
  },
});

export const {
  setVehicles,
  mergeVehicles,
  setConnected,
  setLastUpdated,
  setShowcase,
  applyPositions,
  clearShowcaseLive,
  setCarSubscriptionState,
} = vehiclesSlice.actions;
export default vehiclesSlice.reducer;
