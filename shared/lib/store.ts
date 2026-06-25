import { configureStore } from "@reduxjs/toolkit";
import { authReducer, meCacheSyncMiddleware } from "@/entities/auth/session";
import {
  vehiclesReducer,
  selectedVehicleReducer,
} from "@/entities/client/vehicle";
import rentalReducer from "@/entities/client/rental/model/rentalSlice";
import { inspectionsReducer } from "@/entities/mechanic/inspection/list";
import { inspectionV2Reducer } from "@/entities/mechanic/inspection/flow";
import { clientRentV2Reducer } from "@/entities/client/rent/flow";
import {
  mechanicFleetReducer,
  selectedMechanicVehicleReducer,
} from "@/entities/mechanic/vehicle";
import { chatReducer } from "@/entities/chat";
import { chatClientReducer } from "@/entities/chat-client";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    selectedVehicle: selectedVehicleReducer,
    vehicles: vehiclesReducer,
    rental: rentalReducer,
    mechanicInspections: inspectionsReducer,
    mechanicInspectionV2: inspectionV2Reducer,
    clientRentV2: clientRentV2Reducer,
    mechanicFleet: mechanicFleetReducer,
    selectedMechanicVehicle: selectedMechanicVehicleReducer,
    chat: chatReducer,
    chatClient: chatClientReducer,
  },
  // `meCacheSyncMiddleware` слушает мутации `auth.user` и пишет cookie
  // `azv_me_cache` → middleware и SSR-стэк всегда видят свежий снимок
  // без ожидания следующего fetchMe (см. `entities/auth/session/model/
  // me-cache-sync.ts`). `prepend` важен — listener должен видеть action
  // до того, как ReduxDevTools/serializableCheck его перехватят.
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().prepend(meCacheSyncMiddleware.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
