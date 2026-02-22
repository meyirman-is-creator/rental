import { configureStore } from "@reduxjs/toolkit";
import clientMapReducer from "@/page-layers/client-map/model/clientMapSlice";
import authReducer from "@/entities/auth/model/authSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    clientMap: clientMapReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
