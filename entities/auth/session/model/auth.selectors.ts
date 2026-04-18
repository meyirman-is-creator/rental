import type { RootState } from "@/shared/lib/store";

export const selectUser = (state: RootState) => state.auth.user;
export const selectAuthStatus = (state: RootState) => state.auth.status;
export const selectIsAuthenticated = (state: RootState) =>
  state.auth.user !== null;
export const selectServerTimeOffsetMs = (state: RootState) =>
  state.auth.serverTimeOffsetMs;
