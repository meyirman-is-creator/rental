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
    let scrollAncestor: Element | null = null;

    // Ближайший вверх по дереву предок, у которого есть собственный
    // скролл по вертикали. Если такой есть и он прокручен — жест
    // pull-to-refresh не должен срабатывать, потому что сверху ещё есть
    // контент. Без этого хук смотрит только на window.scrollY, а в
    // mechanic-layout реальный скролл живёт внутри `.content`
    // (overflow: auto), при этом window всегда на 0.
    const findScrollableAncestor = (el: Element | null): Element | null => {
      for (let n = el; n && n !== document.body; n = n.parentElement) {
        const s = getComputedStyle(n);
        const oy = s.overflowY;
        if (
          (oy === "auto" || oy === "scroll") &&
          n.scrollHeight > n.clientHeight
        ) {
          return n;
        }
      }
      return null;
    };

    const isAtTop = (): boolean => {
      const docScrollTop =
        document.scrollingElement?.scrollTop ??
        document.documentElement.scrollTop ??
        window.scrollY ??
        0;
      if (docScrollTop > 4) return false;
      if (scrollAncestor && scrollAncestor.scrollTop > 4) return false;
      return true;
    };

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length > 1) {
        multiTouch = true;
        return;
      }
      multiTouch = false;
      const target =
        e.target instanceof Element ? (e.target as Element) : null;
      scrollAncestor = findScrollableAncestor(target);
      // Жест запускаем только если ни document, ни ближайший скроллящийся
      // предок не прокручены — то есть сверху реально ничего нет.
      if (!isAtTop()) {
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
      // Re-check скроллящегося предка каждый move: пользователь мог
      // прокрутить контент во время жеста, контейнер мог измениться
      // (новые элементы подгрузились), да и стартовая проверка не
      // гарантирует «верх» на момент начала перетягивания, если за
      // время инерции что-то сдвинулось.
      if (!isAtTop()) {
        armed = false;
        setState("idle");
        setPullDistance(0);
        lastDelta = 0;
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
      scrollAncestor = null;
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
