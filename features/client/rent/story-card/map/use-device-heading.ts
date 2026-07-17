"use client";

import { useCallback, useEffect, useRef, useState } from "react";

// Курс устройства для компаса. Источников три, порядок предпочтения:
//
//   1. iOS Safari — DeviceOrientationEvent.webkitCompassHeading (уже в
//      компасных градусах, 0 = север, по часовой).
//   2. Android / Chrome — deviceorientationabsolute + alpha. alpha
//      считается против часовой стрелки, поэтому компасный курс = 360 - alpha.
//   3. Фоллбэк — heading = 0 (север вверху). Виджет всё равно рендерится
//      — промпт этапа 1.4 явно говорит: "не должен исчезать или показывать
//      ошибку".
//
// iOS 13+ требует DeviceOrientationEvent.requestPermission() и жёстко
// требует пользовательского жеста — вешаем на явную кнопку. Автовызов
// на mount тихо реджектится и портит UX (юзер жмёт кнопку, а состояние
// уже "denied").

export type DeviceHeadingState =
  | { status: "idle" }
  | { status: "unsupported" }
  | { status: "needs-permission" } // iOS 13+ до user gesture
  | { status: "denied" }
  | { status: "ready"; heading: number };

interface WebkitDeviceOrientationEvent extends DeviceOrientationEvent {
  webkitCompassHeading?: number;
}

type DeviceOrientationEventCtorIOS = typeof DeviceOrientationEvent & {
  requestPermission?: () => Promise<"granted" | "denied">;
};

function extractHeading(e: WebkitDeviceOrientationEvent): number | null {
  if (typeof e.webkitCompassHeading === "number") {
    return e.webkitCompassHeading;
  }
  if (e.absolute && typeof e.alpha === "number") {
    return (360 - e.alpha) % 360;
  }
  return null;
}

export interface UseDeviceHeadingApi {
  state: DeviceHeadingState;
  /** Вызывается по клику юзера — обязательно, iOS требует жеста. */
  request: () => Promise<void>;
}

function initialState(): DeviceHeadingState {
  // Начальное состояние высчитываем сразу — иначе пришлось бы setState
  // внутри useEffect, что React 19 запрещает (cascading renders).
  if (typeof window === "undefined") return { status: "idle" };
  if (typeof DeviceOrientationEvent === "undefined") {
    return { status: "unsupported" };
  }
  const Ctor = DeviceOrientationEvent as DeviceOrientationEventCtorIOS;
  if (typeof Ctor.requestPermission === "function") {
    return { status: "needs-permission" };
  }
  return { status: "idle" };
}

export function useDeviceHeading(): UseDeviceHeadingApi {
  const [state, setState] = useState<DeviceHeadingState>(initialState);
  const handlerRef = useRef<((e: DeviceOrientationEvent) => void) | null>(null);

  const detach = useCallback(() => {
    const h = handlerRef.current;
    if (!h) return;
    window.removeEventListener(
      "deviceorientationabsolute",
      h as EventListener,
    );
    window.removeEventListener("deviceorientation", h);
    handlerRef.current = null;
  }, []);

  const attach = useCallback(() => {
    if (handlerRef.current) return;
    const handler = (e: DeviceOrientationEvent) => {
      const heading = extractHeading(e as WebkitDeviceOrientationEvent);
      if (heading != null) {
        setState({ status: "ready", heading });
      }
    };
    handlerRef.current = handler;
    // deviceorientationabsolute — Chrome/Android; deviceorientation —
    // iOS Safari (там нужно webkitCompassHeading). Слушаем оба, extractHeading
    // разберёт, что доступно.
    window.addEventListener(
      "deviceorientationabsolute",
      handler as EventListener,
      { passive: true },
    );
    window.addEventListener("deviceorientation", handler, { passive: true });
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (typeof DeviceOrientationEvent === "undefined") return;
    const Ctor = DeviceOrientationEvent as DeviceOrientationEventCtorIOS;
    // iOS 13+ ждёт жеста — подключимся из request().
    if (typeof Ctor.requestPermission === "function") return;
    attach();
    return detach;
  }, [attach, detach]);

  const request = useCallback(async () => {
    const Ctor = DeviceOrientationEvent as DeviceOrientationEventCtorIOS;
    if (typeof Ctor.requestPermission !== "function") {
      // Не iOS 13+ — просто подключаемся.
      attach();
      return;
    }
    try {
      const res = await Ctor.requestPermission();
      if (res === "granted") {
        attach();
        // status уточнится на первом событии — до этого показываем "idle".
        setState({ status: "idle" });
      } else {
        setState({ status: "denied" });
      }
    } catch {
      setState({ status: "denied" });
    }
  }, [attach]);

  return { state, request };
}
