import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import type { User } from "./types";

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

async function getServerTimeOffset(): Promise<number> {
  try {
    const GRAPHQL_URL =
      process.env.NEXT_PUBLIC_GRAPHQL_URL ?? "https://graphql.azvmotors.kz/graphql";
    const beforeMs = Date.now();
    const res = await fetch(GRAPHQL_URL, { method: "HEAD" });
    const afterMs = Date.now();
    const dateHeader = res.headers.get("Date");
    if (!dateHeader) return 0;
    const serverMs = new Date(dateHeader).getTime();
    const clientMs = (beforeMs + afterMs) / 2;
    return clientMs - serverMs;
  } catch {
    return 0;
  }
}

export const fetchMe = createAsyncThunk<FetchMeResult, void, { rejectValue: string }>(
  "auth/fetchMe",
  async (_, { rejectWithValue }) => {
    const { getMe } = await import("../api/auth-api");
    try {
      const [user, serverTimeOffsetMs] = await Promise.all([
        getMe(),
        getServerTimeOffset(),
      ]);
      return { user, serverTimeOffsetMs };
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

export const { setUser, clearUser } = authSlice.actions;
export default authSlice.reducer;
