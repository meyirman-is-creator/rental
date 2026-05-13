export type ThemeMode = "light" | "dark" | "system" | "auto";

export type ResolvedTheme = "light" | "dark";

export const THEME_STORAGE_KEY = "azv-theme";

/** Часы локального времени, считающиеся "ночными" в режиме auto. */
export const AUTO_DARK_START_HOUR = 19; // 19:00 — темная
export const AUTO_DARK_END_HOUR = 7; // 07:00 — светлая
