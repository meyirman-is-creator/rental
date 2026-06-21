import {
  createListenerMiddleware,
  isAnyOf,
  type TypedStartListening,
} from "@reduxjs/toolkit";
import { serializeUserForCache } from "@/entities/auth/me";
import type { User } from "@/entities/auth/me";
import { saveMeCache, clearMeCache } from "../lib/token";
import {
  applyIncomingChatMessage,
  clearUser,
  fetchMe,
  setUnreadChat,
  setUnreadNotifications,
  setUser,
} from "./auth.slice";

// Локальный RootState — глобальный лежит в `shared/lib/store.ts`, его
// здесь нельзя импортить (циклический: store → session → store). Нам
// достаточно знать форму `auth.user`, чтобы прочитать его в эффекте.
interface AuthOnlyState {
  auth: { user: User | null };
}

type AppStartListening = TypedStartListening<AuthOnlyState>;

/**
 * RTK-listener middleware: автоматически синкает Redux `auth.user`
 * в cookie `azv_me_cache` после ЛЮБОЙ мутации auth-slice'а.
 *
 * Зачем: middleware и SSR-стэк читают этот cookie ДО hydration'а.
 * Раньше callsite'ы вручную звали `saveMeCache(...)` после каждого
 * `getMe()`, и любой пропущенный — стейл cookie и редирект-баги.
 * С этим listener'ом callsite просто делает `dispatch(setUser(...))`
 * или `dispatch(fetchMe())`, а cookie обновится сам.
 *
 * Слушаем все action'ы, которые меняют `state.auth.user`:
 *   - `fetchMe.fulfilled` — асинхронная подгрузка /user/me
 *   - `setUser`           — синхронная установка (login flow, WS)
 *   - `clearUser`         — logout / 401 cleanup
 *   - `setUnreadNotifications`, `setUnreadChat`, `applyIncomingChatMessage`
 *     — push-обновления не меняют поля cookie напрямую (cookie живёт
 *     middleware-критичными полями), но переписать payload идемпотентно
 *     и стоит копейки — оставляем для целостности.
 *
 * `clearUser` приводит `auth.user = null` → cookie удаляется
 * (`clearMeCache`). Это покрывает logout-сценарий без необходимости
 * вручную звать `clearTokens()` (последний всё равно удаляет cookie,
 * но дублирование безопасно).
 */
export const meCacheSyncMiddleware = createListenerMiddleware();

const startAppListening = meCacheSyncMiddleware.startListening as AppStartListening;

startAppListening({
  matcher: isAnyOf(
    fetchMe.fulfilled,
    setUser,
    clearUser,
    setUnreadNotifications,
    setUnreadChat,
    applyIncomingChatMessage,
  ),
  effect: (_action, api) => {
    // SSR-страница не имеет document — никаких записей. Listener
    // отрабатывает только в браузерном рантайме.
    if (typeof document === "undefined") return;
    const state = api.getState();
    const user = state.auth.user;
    if (user) {
      saveMeCache(serializeUserForCache(user));
    } else {
      clearMeCache();
    }
  },
});
