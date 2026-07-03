// Таймаут PATCH /photos (загрузка одного кадра). 60s — верхняя оценка на
// плохой мобильной сети (3G с 5–10 Мб JPEG после сжатия). Ниже — PATCH
// падает по AbortController; выше — механик перестаёт понимать «завис ли».
export const DEFAULT_PHOTO_PUSH_TIMEOUT_MS = 60_000;
