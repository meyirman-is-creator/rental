import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import type { User } from "./types";

type AuthStatus = "idle" | "loading" | "success" | "error";

interface AuthState {
  user: User | null;
  status: AuthStatus;
}

const initialState: AuthState = {
  user: null,
  status: "idle",
};

export const fetchMe = createAsyncThunk<User, void, { rejectValue: string }>(
  "auth/fetchMe",
  async (_, { rejectWithValue }) => {
    const { getMe } = await import("../api/auth-api");
    try {
      return await getMe();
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
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMe.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchMe.fulfilled, (state, action) => {
        state.user = action.payload;
        state.status = "success";
      })
      .addCase(fetchMe.rejected, (state) => {
        state.user = null;
        state.status = "error";
      });
  },
});

export const { setUser, clearUser } = authSlice.actions;
export default authSlice.reducer;
