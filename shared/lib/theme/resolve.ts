import {
  AUTO_DARK_END_HOUR,
  AUTO_DARK_START_HOUR,
  type ResolvedTheme,
  type ThemeMode,
} from "./types";

/** В режиме auto: 19:00–07:00 локального времени — dark, иначе light. */
export function resolveAutoByClock(date: Date = new Date()): ResolvedTheme {
  const hour = date.getHours();
  if (AUTO_DARK_START_HOUR <= AUTO_DARK_END_HOUR) {
    return hour >= AUTO_DARK_START_HOUR && hour < AUTO_DARK_END_HOUR
      ? "dark"
      : "light";
  }
  return hour >= AUTO_DARK_START_HOUR || hour < AUTO_DARK_END_HOUR
    ? "dark"
    : "light";
}

export function resolveBySystem(): ResolvedTheme {
  if (typeof window === "undefined") return "light";
  const mql = window.matchMedia?.("(prefers-color-scheme: dark)");
  return mql && mql.matches ? "dark" : "light";
}

export function resolveTheme(mode: ThemeMode): ResolvedTheme {
  if (mode === "light" || mode === "dark") return mode;
  if (mode === "auto") return resolveAutoByClock();
  return resolveBySystem();
}

/** Сколько мс до следующего "переключения" в режиме auto. */
export function msUntilNextAutoSwitch(date: Date = new Date()): number {
  const now = date.getTime();
  const next = new Date(date);
  next.setSeconds(0, 0);
  next.setMinutes(0);
  const currentlyDark = resolveAutoByClock(date) === "dark";
  if (currentlyDark) {
    if (date.getHours() >= AUTO_DARK_START_HOUR) {
      next.setDate(next.getDate() + 1);
      next.setHours(AUTO_DARK_END_HOUR);
    } else {
      next.setHours(AUTO_DARK_END_HOUR);
    }
  } else {
    next.setHours(AUTO_DARK_START_HOUR);
    if (next.getTime() <= now) next.setDate(next.getDate() + 1);
  }
  return Math.max(60_000, next.getTime() - now);
}
