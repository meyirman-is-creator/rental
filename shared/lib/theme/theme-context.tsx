"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  msUntilNextAutoSwitch,
  resolveTheme,
} from "./resolve";
import {
  THEME_STORAGE_KEY,
  type ResolvedTheme,
  type ThemeMode,
} from "./types";

type ThemeContextValue = {
  mode: ThemeMode;
  resolved: ResolvedTheme;
  setMode: (mode: ThemeMode) => void;
  toggle: () => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

function applyThemeToDocument(mode: ThemeMode, resolved: ResolvedTheme) {
  if (typeof document === "undefined") return;
  document.documentElement.setAttribute("data-theme", resolved);
  document.documentElement.setAttribute("data-theme-mode", mode);
}

function readStoredMode(): ThemeMode {
  if (typeof window === "undefined") return "auto";
  try {
    const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (raw === "light" || raw === "dark" || raw === "system" || raw === "auto") {
      return raw;
    }
  } catch {
    /* noop */
  }
  return "auto";
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>("auto");
  const [resolved, setResolved] = useState<ResolvedTheme>("light");
  const autoTimer = useRef<number | null>(null);

  // Один раз на mount синхронизируемся с localStorage / документом.
  useEffect(() => {
    const initial = readStoredMode();
    const initialResolved = resolveTheme(initial);
    setModeState(initial);
    setResolved(initialResolved);
    applyThemeToDocument(initial, initialResolved);
  }, []);

  // При смене mode пишем в storage, document и пересчитываем resolved.
  useEffect(() => {
    const next = resolveTheme(mode);
    setResolved(next);
    applyThemeToDocument(mode, next);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, mode);
    } catch {
      /* noop */
    }
  }, [mode]);

  // Слушаем system prefers-color-scheme только в режиме system.
  useEffect(() => {
    if (mode !== "system") return;
    if (typeof window === "undefined") return;
    const mql = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      const next: ResolvedTheme = mql.matches ? "dark" : "light";
      setResolved(next);
      applyThemeToDocument("system", next);
    };
    mql.addEventListener?.("change", onChange);
    return () => mql.removeEventListener?.("change", onChange);
  }, [mode]);

  // В режиме auto — пересчитываем при пересечении 07:00 / 19:00.
  useEffect(() => {
    if (autoTimer.current != null) {
      window.clearTimeout(autoTimer.current);
      autoTimer.current = null;
    }
    if (mode !== "auto") return;
    const schedule = () => {
      const wait = msUntilNextAutoSwitch();
      autoTimer.current = window.setTimeout(() => {
        const next = resolveTheme("auto");
        setResolved(next);
        applyThemeToDocument("auto", next);
        schedule();
      }, wait);
    };
    schedule();
    return () => {
      if (autoTimer.current != null) window.clearTimeout(autoTimer.current);
      autoTimer.current = null;
    };
  }, [mode]);

  // Возврат во вкладку — пересчёт в режиме auto (можно проспать таймер).
  useEffect(() => {
    if (mode !== "auto") return;
    const onVisible = () => {
      if (document.visibilityState === "visible") {
        const next = resolveTheme("auto");
        setResolved(next);
        applyThemeToDocument("auto", next);
      }
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [mode]);

  const setMode = useCallback((next: ThemeMode) => setModeState(next), []);
  const toggle = useCallback(() => {
    setModeState((prev) => {
      const currentResolved = resolveTheme(prev);
      return currentResolved === "dark" ? "light" : "dark";
    });
  }, []);

  const value = useMemo<ThemeContextValue>(
    () => ({ mode, resolved, setMode, toggle }),
    [mode, resolved, setMode, toggle],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (ctx == null) {
    return {
      mode: "auto",
      resolved: "light",
      setMode: () => {},
      toggle: () => {},
    };
  }
  return ctx;
}
