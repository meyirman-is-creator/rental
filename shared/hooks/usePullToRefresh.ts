"use client";

import { useEffect, useState } from "react";

export type PullState = "idle" | "pulling" | "refreshing";

export interface PullStateData {
  state: PullState;
  pullDistance: number;
  progress: number;
}

interface Options {
  /** Сколько px нужно вытянуть, чтобы запустить refresh. По умолчанию 80. */
  thresholdPx?: number;
  /** Потолок визуального вытягивания. По умолчанию 120. */
  maxPullPx?: number;
  /** Сопротивление: 0.5 — палец двигает контейнер вдвое медленнее. */
  resistance?: number;
  /** Пауза «refreshing» перед reload — чтобы спиннер был виден. */
  refreshDelayMs?: number;
  /** Включён ли жест. На desktop по умолчанию off. */
  enabled?: boolean;
}

const DEFAULT_THRESHOLD = 80;
const DEFAULT_MAX_PULL = 120;
const DEFAULT_RESISTANCE = 0.5;
const DEFAULT_REFRESH_DELAY_MS = 600;

/**
 * Жест «потянуть сверху вниз → reload страницы» по модели нативного
 * pull-to-refresh. Слушает touchstart/touchmove/touchend на document,
 * срабатывает только если страница реально находится на самом верху
 * (scrollY === 0). Во время жеста рисуется внешним компонентом
 * `<PullToRefreshIndicator>` — хук возвращает (`pullDistance`, `state`,
 * `progress`), компонент сам решает, как отрисовать спиннер.
 *
 * На desktop возвращает idle/0/0 без подписок.
 */
export function usePullToRefresh(options: Options = {}): PullStateData {
  const threshold = options.thresholdPx ?? DEFAULT_THRESHOLD;
  const maxPull = options.maxPullPx ?? DEFAULT_MAX_PULL;
  const resistance = options.resistance ?? DEFAULT_RESISTANCE;
  const refreshDelay = options.refreshDelayMs ?? DEFAULT_REFRESH_DELAY_MS;
  const enabled = options.enabled ?? true;

  const [state, setState] = useState<PullState>("idle");
  const [pullDistance, setPullDistance] = useState(0);

  useEffect(() => {
    if (!enabled) return;
    if (typeof window === "undefined") return;
    if (!("ontouchstart" in window)) return;

    let startY: number | null = null;
    let startX: number | null = null;
    let lastDelta = 0;
    let multiTouch = false;
    let armed = false;

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length > 1) {
        multiTouch = true;
        return;
      }
      multiTouch = false;
      const scrollTop =
        document.scrollingElement?.scrollTop ??
        document.documentElement.scrollTop ??
        window.scrollY ??
        0;
      // Жест запускаем только если страница реально на верху.
      if (scrollTop > 4) {
        startY = null;
        startX = null;
        armed = false;
        return;
      }
      const t = e.touches[0];
      startY = t.clientY;
      startX = t.clientX;
      armed = true;
      lastDelta = 0;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (!armed || multiTouch || startY === null || startX === null) return;
      const t = e.touches[0];
      const rawDy = t.clientY - startY;
      const rawDx = t.clientX - startX;
      // Если движение в основном горизонтальное — это свайп между табами,
      // не наш жест.
      if (Math.abs(rawDx) > Math.abs(rawDy) + 4) {
        armed = false;
        setState("idle");
        setPullDistance(0);
        return;
      }
      // Только вниз. Если палец пошёл вверх — игнор.
      if (rawDy <= 0) {
        if (lastDelta !== 0) {
          lastDelta = 0;
          setPullDistance(0);
          setState("idle");
        }
        return;
      }
      const distance = Math.min(maxPull, rawDy * resistance);
      lastDelta = distance;
      setPullDistance(distance);
      setState("pulling");
      // Блокируем нативный скролл/overscroll, пока ведём жест.
      if (e.cancelable) e.preventDefault();
    };

    const finish = () => {
      if (!armed) return;
      armed = false;
      if (lastDelta >= threshold) {
        setState("refreshing");
        setPullDistance(threshold);
        triggerHaptic();
        window.setTimeout(() => {
          window.location.reload();
        }, refreshDelay);
      } else {
        setState("idle");
        setPullDistance(0);
      }
      lastDelta = 0;
      startY = null;
      startX = null;
    };

    document.addEventListener("touchstart", onTouchStart, { passive: true });
    document.addEventListener("touchmove", onTouchMove, { passive: false });
    document.addEventListener("touchend", finish, { passive: true });
    document.addEventListener("touchcancel", finish, { passive: true });

    return () => {
      document.removeEventListener("touchstart", onTouchStart);
      document.removeEventListener("touchmove", onTouchMove);
      document.removeEventListener("touchend", finish);
      document.removeEventListener("touchcancel", finish);
    };
  }, [enabled, threshold, maxPull, resistance, refreshDelay]);

  const progress = Math.min(1, pullDistance / threshold);
  return { state, pullDistance, progress };
}

function triggerHaptic(): void {
  if (typeof window === "undefined") return;
  try {
    window.ReactNativeWebView?.postMessage(
      JSON.stringify({ action: "haptic", data: { intensity: "medium" } }),
    );
  } catch {
    /* swallow */
  }
  const vibrate = navigator.vibrate?.bind(navigator);
  if (!vibrate) return;
  try {
    vibrate(30);
  } catch {
    /* iOS Safari throws SecurityError outside user gesture — ignore. */
  }
}
