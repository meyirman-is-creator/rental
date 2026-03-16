import { configureStore } from "@reduxjs/toolkit";
import clientMapReducer from "@/page-layers/client-map/model/clientMapSlice";
import authReducer from "@/entities/auth/model/authSlice";
import vehiclesReducer from "@/entities/client/model/vehiclesSlice";
import rentalReducer from "@/entities/rental/model/rentalSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    clientMap: clientMapReducer,
    vehicles: vehiclesReducer,
    rental: rentalReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
