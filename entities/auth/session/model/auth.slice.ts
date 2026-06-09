import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { getMeWithServerTime } from "../../me/api/get-me";
import type { User, UserLastChatMessage } from "../../me/model/types";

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
    setUnreadChat(state, action: PayloadAction<number>) {
      if (!state.user) return;
      const next = Math.max(0, action.payload | 0);
      const last = state.user.lastChatMessage;
      state.user = {
        ...state.user,
        lastChatMessage: last
          ? { ...last, unreadCount: next }
          : last,
      };
    },
    /**
     * Применяет к пользователю новое сообщение, доставленное по WS, чтобы
     * меню могло обновить preview-строку и бейдж непрочитанных без перезапроса
     * `/user/me`. Счётчик растёт только на сообщениях не от самого пользователя
     * (иначе ответ юзера завышал бы число «непрочитанных»).
     */
    applyIncomingChatMessage(
      state,
      action: PayloadAction<{
        chatId: string | null;
        id: string | null;
        body: string | null;
        sender: UserLastChatMessage["sender"];
        senderName: string | null;
        hasImage: boolean;
        hasVoice: boolean;
        sentAt: string | null;
      }>,
    ) {
      if (!state.user) return;
      const p = action.payload;
      const fromUser = p.sender === "user";
      const prev = state.user.lastChatMessage;
      const prevUnread = prev?.unreadCount ?? 0;
      // Дедуп: если то же серверное id уже отражено в preview, ничего не делаем.
      if (prev && p.id && prev.id === p.id) return;
      const nextLast: UserLastChatMessage = {
        chatId: p.chatId ?? prev?.chatId ?? null,
        id: p.id,
        body: p.body,
        sender: p.sender,
        senderName: p.senderName,
        fromMe: fromUser,
        hasImage: p.hasImage,
        hasVoice: p.hasVoice,
        sentAt: p.sentAt,
        unreadCount: fromUser ? 0 : prevUnread + 1,
      };
      state.user = { ...state.user, lastChatMessage: nextLast };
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

export const {
  setUser,
  clearUser,
  setUnreadNotifications,
  setUnreadChat,
  applyIncomingChatMessage,
} = authSlice.actions;
export default authSlice.reducer;
