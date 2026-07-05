"use client";

import { useEffect } from "react";

/**
 * Замораживает `env(safe-area-inset-*)` в CSS-переменных
 * `--safe-area-top-frozen`, `--safe-area-bottom-frozen`,
 * `--safe-area-left-frozen`, `--safe-area-right-frozen`.
 *
 * Зачем: на iOS Safari / WKWebView `env(safe-area-inset-top)` может
 * «залипать» на 0 после того, как full-screen overlay (`position: fixed;
 * inset: 0`) был показан и убран. Симптом: открыл модалку договора,
 * закрыл → шапка страницы теряет верхний отступ и упирается в notch;
 * возвращается только после reload.
 *
 * Решение: один раз при mount измеряем реальные значения через test-div
 * (пока env() ещё не «сломан») и пишем их в CSS-переменные на `<html>`.
 * SCSS использует `var(--safe-area-top-frozen, env(safe-area-inset-top, 0px))`
 * — где мы уже замерили, берётся зафиксированное значение; где нет —
 * фолбэк на env(). Значения пересчитываются на `orientationchange`,
 * потому что при повороте safe-area реально меняется.
 */
export function useSafeAreaFreeze(): void {
  useEffect(() => {
    if (typeof document === "undefined") return;

    const measure = () => {
      const el = document.createElement("div");
      el.style.cssText =
        "position:fixed;top:0;left:0;visibility:hidden;pointer-events:none;" +
        "padding-top:env(safe-area-inset-top);" +
        "padding-bottom:env(safe-area-inset-bottom);" +
        "padding-left:env(safe-area-inset-left);" +
        "padding-right:env(safe-area-inset-right);";
      document.body.appendChild(el);
      const cs = getComputedStyle(el);
      const top = cs.paddingTop;
      const bottom = cs.paddingBottom;
      const left = cs.paddingLeft;
      const right = cs.paddingRight;
      document.body.removeChild(el);

      const root = document.documentElement;
      root.style.setProperty("--safe-area-top-frozen", top);
      root.style.setProperty("--safe-area-bottom-frozen", bottom);
      root.style.setProperty("--safe-area-left-frozen", left);
      root.style.setProperty("--safe-area-right-frozen", right);
    };

    measure();

    const onOrientationChange = () => {
      // Даём браузеру применить новую ориентацию перед замером.
      window.setTimeout(measure, 100);
    };
    window.addEventListener("orientationchange", onOrientationChange);
    return () => {
      window.removeEventListener("orientationchange", onOrientationChange);
    };
  }, []);
}
