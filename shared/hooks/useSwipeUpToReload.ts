"use client";

import { useEffect } from "react";

interface Options {
  /** Минимальная длина свайпа вверх в px. По умолчанию 140 — заведомо
   *  больше, чем случайный «доскролл» инерцией. */
  thresholdPx?: number;
  /** Максимальное время свайпа в мс. Долгий drag не считается. */
  maxDurationMs?: number;
  /** Стартовать только из нижней зоны экрана (доли высоты). По
   *  умолчанию 0.4 — нижние 40% экрана. Это защищает от ложных
   *  срабатываний, когда пользователь просто листает контент сверху. */
  startFromBottomRatio?: number;
}

// Глобальный жест «свайп пальцем снизу-вверх → reload страницы».
//
// Срабатывает, когда:
//   1. касание начинается в нижних `startFromBottomRatio` экрана;
//   2. одна точка касания (не pinch/zoom);
//   3. за `maxDurationMs` палец уехал вверх минимум на `thresholdPx`;
//   4. горизонтальный сдвиг не превышает вертикальный (это именно
//      вертикальный свайп, а не диагональ).
//
// Под капотом — обычные touch-листенеры на document, без блокировки
// нативного скролла. На десктопе хук — no-op.
export function useSwipeUpToReload(options: Options = {}) {
  const thresholdPx = options.thresholdPx ?? 140;
  const maxDurationMs = options.maxDurationMs ?? 600;
  const startFromBottomRatio = options.startFromBottomRatio ?? 0.4;

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!("ontouchstart" in window)) return;

    let startY: number | null = null;
    let startX: number | null = null;
    let startedAt = 0;
    let multiTouch = false;

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length > 1) {
        multiTouch = true;
        return;
      }
      multiTouch = false;
      const t = e.touches[0];
      const vh = window.innerHeight || document.documentElement.clientHeight;
      const minStartY = vh * (1 - startFromBottomRatio);
      // Жест разрешён только из нижней части экрана.
      if (t.clientY < minStartY) {
        startY = null;
        return;
      }
      startY = t.clientY;
      startX = t.clientX;
      startedAt = Date.now();
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (multiTouch || startY === null || startX === null) {
        startY = null;
        startX = null;
        return;
      }
      const endTouch = e.changedTouches[0];
      if (!endTouch) {
        startY = null;
        startX = null;
        return;
      }
      const deltaY = endTouch.clientY - startY;
      const deltaX = endTouch.clientX - startX;
      const elapsed = Date.now() - startedAt;

      const upward = deltaY < -thresholdPx;
      const mostlyVertical = Math.abs(deltaY) > Math.abs(deltaX);
      const inTime = elapsed <= maxDurationMs;

      startY = null;
      startX = null;

      if (upward && mostlyVertical && inTime) {
        // Лёгкая пауза, чтобы успели сняться pending touch-евенты.
        setTimeout(() => window.location.reload(), 0);
      }
    };

    document.addEventListener("touchstart", onTouchStart, { passive: true });
    document.addEventListener("touchend", onTouchEnd, { passive: true });
    document.addEventListener("touchcancel", onTouchEnd, { passive: true });

    return () => {
      document.removeEventListener("touchstart", onTouchStart);
      document.removeEventListener("touchend", onTouchEnd);
      document.removeEventListener("touchcancel", onTouchEnd);
    };
  }, [thresholdPx, maxDurationMs, startFromBottomRatio]);
}
