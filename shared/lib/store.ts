import { configureStore } from "@reduxjs/toolkit";
import { authReducer } from "@/entities/auth/session";
import {
  vehiclesReducer,
  selectedVehicleReducer,
} from "@/entities/client/vehicle";
import rentalReducer from "@/entities/client/rental/model/rentalSlice";
import { deliveryReducer } from "@/entities/mechanic/delivery";
import { mechanicCarsReducer } from "@/entities/mechanic/car";
import { inspectionsReducer } from "@/entities/mechanic/inspection";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    selectedVehicle: selectedVehicleReducer,
    vehicles: vehiclesReducer,
    rental: rentalReducer,
    mechanicDelivery: deliveryReducer,
    mechanicCars: mechanicCarsReducer,
    mechanicInspections: inspectionsReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
