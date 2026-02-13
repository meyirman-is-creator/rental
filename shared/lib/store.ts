import { configureStore } from "@reduxjs/toolkit";
import clientMapReducer from "@/page-layers/client-map/model/clientMapSlice";

export const store = configureStore({
  reducer: {
    clientMap: clientMapReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
