import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { RentalState } from "./types";

// Серверное состояние клиентской аренды v2 — кэш ответа GET /state,
// обновляется каждой мутацией. Источник истины — бэк; этот slice
// хранит последний снапшот для рендера и быстрых селекторов.

interface RentSliceState {
  byId: Record<string, RentalState>;
  pendingById: Record<string, boolean>;
  errorById: Record<string, string | null>;
}

const initialState: RentSliceState = {
  byId: {},
  pendingById: {},
  errorById: {},
};

const slice = createSlice({
  name: "clientRentV2",
  initialState,
  reducers: {
    setRentState(state, action: PayloadAction<RentalState>) {
      const data = action.payload;
      state.byId[data.rental_id] = data;
      state.errorById[data.rental_id] = null;
    },
    setRentPending(
      state,
      action: PayloadAction<{ rentalId: string; pending: boolean }>,
    ) {
      const { rentalId, pending } = action.payload;
      state.pendingById[rentalId] = pending;
    },
    setRentError(
      state,
      action: PayloadAction<{ rentalId: string; error: string | null }>,
    ) {
      const { rentalId, error } = action.payload;
      state.errorById[rentalId] = error;
    },
    clearRent(state, action: PayloadAction<string>) {
      const id = action.payload;
      delete state.byId[id];
      delete state.pendingById[id];
      delete state.errorById[id];
    },
  },
});

export const { setRentState, setRentPending, setRentError, clearRent } =
  slice.actions;

export default slice.reducer;
