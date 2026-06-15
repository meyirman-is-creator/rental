// Cookie с серверным TTL живёт в middleware (azv_active_inspection).
// Здесь — клиент-сайд хелперы для синхронной инвалидации после
// /complete и /cancel: middleware следующим запросом не должен
// слать механика обратно в только что закрытый осмотр.
//
// Имя ключа должно совпадать с константой ACTIVE_INSPECTION_KEY в
// middleware.ts. Дублируем строкой, чтобы клиентский хелпер не тянул
// серверный middleware-модуль в бандл.

const ACTIVE_INSPECTION_COOKIE = "azv_active_inspection";

export function clearActiveInspectionCookie(): void {
  if (typeof document === "undefined") return;
  document.cookie = `${ACTIVE_INSPECTION_COOKIE}=; Max-Age=0; path=/; SameSite=Lax`;
}
