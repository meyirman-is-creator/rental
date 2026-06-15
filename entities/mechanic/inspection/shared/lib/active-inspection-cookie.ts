// После /complete или /cancel сервер уже обновил active_inspection в /me
// (поле станет null), но middleware всё ещё имеет старый me в cookie
// azv_me_cache (TTL — 1 год). Стираем кэш, чтобы следующий же запрос
// рефетчил me и больше не редиректил в только что закрытую инспекцию.
//
// Имя ключа должно совпадать с константой ME_CACHE_KEY в middleware.ts.

const ME_CACHE_COOKIE = "azv_me_cache";

export function invalidateMeCacheCookie(): void {
  if (typeof document === "undefined") return;
  document.cookie = `${ME_CACHE_COOKIE}=; Max-Age=0; path=/; SameSite=Lax`;
}

/** Совместимый алиас под старое имя — используется в хуках complete/cancel. */
export const clearActiveInspectionCookie = invalidateMeCacheCookie;
