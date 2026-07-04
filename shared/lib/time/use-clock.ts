"use client";

import { useEffect, useState } from "react";

/**
 * Форс-рендер компонента каждую секунду. Пауза при скрытой вкладке
 * (visibility-aware) — не жжёт батарею, когда пользователь ушёл в другое
 * приложение. При возврате в foreground сразу тикает.
 *
 * Используется таймерами, которые считают время от опорного `startedAt`:
 * компонент вычисляет elapsed по `Date.now() - startedAt`, а хук только
 * триггерит регулярный рендер.
 *
 * @param intervalMs — интервал тика (по умолчанию 1000мс).
 */
export function useClock(intervalMs: number = 1000): void {
  const [, force] = useState(0);

  useEffect(() => {
    let id: number | null = null;

    const start = () => {
      if (id != null) return;
      id = window.setInterval(() => force((x) => x + 1), intervalMs);
    };
    const stop = () => {
      if (id != null) {
        window.clearInterval(id);
        id = null;
      }
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        // При возврате в foreground — немедленный ре-рендер, чтобы
        // подтянуть elapsed на текущий момент, потом продолжить тикать.
        force((x) => x + 1);
        start();
      } else {
        stop();
      }
    };

    if (document.visibilityState === "visible") start();
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      stop();
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [intervalMs]);
}
