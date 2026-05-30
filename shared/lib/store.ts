import { configureStore } from "@reduxjs/toolkit";
import { authReducer } from "@/entities/auth/session";
import {
  vehiclesReducer,
  selectedVehicleReducer,
} from "@/entities/client/vehicle";
import rentalReducer from "@/entities/client/rental/model/rentalSlice";
import { inspectionsReducer } from "@/entities/mechanic/inspection";
import {
  mechanicFleetReducer,
  selectedMechanicVehicleReducer,
} from "@/entities/mechanic/vehicle";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    selectedVehicle: selectedVehicleReducer,
    vehicles: vehiclesReducer,
    rental: rentalReducer,
    mechanicInspections: inspectionsReducer,
    mechanicFleet: mechanicFleetReducer,
    selectedMechanicVehicle: selectedMechanicVehicleReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
