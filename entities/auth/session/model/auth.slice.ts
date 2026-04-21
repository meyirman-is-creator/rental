import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { getMeWithServerTime } from "../../me/api/get-me";
import type { User } from "../../me/model/types";

type AuthStatus = "idle" | "loading" | "success" | "error";

interface AuthState {
  user: User | null;
  status: AuthStatus;
  serverTimeOffsetMs: number;
}

const initialState: AuthState = {
  user: null,
  status: "idle",
  serverTimeOffsetMs: 0,
};

interface FetchMeResult {
  user: User;
  serverTimeOffsetMs: number;
}

export const fetchMe = createAsyncThunk<FetchMeResult, void, { rejectValue: string }>(
  "auth/fetchMe",
  async (_, { rejectWithValue }) => {
    try {
      return await getMeWithServerTime();
    } catch (err) {
      return rejectWithValue(
        err instanceof Error ? err.message : "Failed to fetch user"
      );
    }
  }
);

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setUser(state, action: PayloadAction<User>) {
      state.user = action.payload;
      state.status = "success";
    },
    clearUser(state) {
      state.user = null;
      state.status = "idle";
      state.serverTimeOffsetMs = 0;
    },
    setUnreadNotifications(state, action: PayloadAction<number>) {
      if (!state.user) return;
      state.user = {
        ...state.user,
        unreadNotificationsCount: Math.max(0, action.payload | 0),
      };
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMe.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchMe.fulfilled, (state, action) => {
        state.user = action.payload.user;
        state.serverTimeOffsetMs = action.payload.serverTimeOffsetMs;
        state.status = "success";
      })
      .addCase(fetchMe.rejected, (state) => {
        state.user = null;
        state.status = "error";
      });
  },
});

export const { setUser, clearUser, setUnreadNotifications } = authSlice.actions;
export default authSlice.reducer;
