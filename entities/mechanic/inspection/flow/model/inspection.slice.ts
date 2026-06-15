import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { InspectionState } from "./types";

// Серверное состояние осмотра — кэш ответа GET /state, обновляется
// каждой мутацией. Источник истины — бэк; этот slice только хранит
// последний снапшот для рендера и быстрых селекторов.

interface InspectionSliceState {
  byId: Record<string, InspectionState>;
  pendingById: Record<string, boolean>;
  errorById: Record<string, string | null>;
}

const initialState: InspectionSliceState = {
  byId: {},
  pendingById: {},
  errorById: {},
};

const slice = createSlice({
  name: "mechanicInspectionV2",
  initialState,
  reducers: {
    setInspectionState(state, action: PayloadAction<InspectionState>) {
      const data = action.payload;
      state.byId[data.rental_id] = data;
      state.errorById[data.rental_id] = null;
    },
    setInspectionPending(
      state,
      action: PayloadAction<{ rentalId: string; pending: boolean }>,
    ) {
      const { rentalId, pending } = action.payload;
      state.pendingById[rentalId] = pending;
    },
    setInspectionError(
      state,
      action: PayloadAction<{ rentalId: string; error: string | null }>,
    ) {
      const { rentalId, error } = action.payload;
      state.errorById[rentalId] = error;
    },
    clearInspection(state, action: PayloadAction<string>) {
      const id = action.payload;
      delete state.byId[id];
      delete state.pendingById[id];
      delete state.errorById[id];
    },
  },
});

export const {
  setInspectionState,
  setInspectionPending,
  setInspectionError,
  clearInspection,
} = slice.actions;

export default slice.reducer;
