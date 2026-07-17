"use client";

import { useEffect, useState } from "react";
import mapboxgl from "mapbox-gl";
import type { CompassStyleId } from "@/entities/client/rent/story-card";

// Хук снимает mapbox-gl оффскрин и отдаёт data-URL для компас-виджета.
// Четыре ключевые тонкости (см. этап 1.3 постановки):
//
//   1. preserveDrawingBuffer: true задаётся ТОЛЬКО при инициализации —
//      без него getCanvas().toDataURL() вернёт прозрачный квадрат, хотя
//      карта на экране будет видна. Опцию нельзя включить позже.
//   2. Ждём событие "idle", не "load" — иначе снимок содержит недогруженные
//      тайлы (заметно по серым квадратам в углах).
//   3. map.remove() обязателен по завершении. Браузер держит ограниченное
//      число WebGL-контекстов (обычно ~16); без remove() после нескольких
//      открытий экрана карта перестаёт рендериться совсем.
//   4. Ретина: контейнер натуральных 560×560, на карточке показываем в
//      280×280 — получаем эффект @2x, тайлы Mapbox приходят детальнее.
//
// Кеш data-URL в sessionStorage по (cacheKey, styleId) — при смене стиля
// в chip-bar не поднимаем ту же карту заново.

export type CompassImageState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "ready"; dataUrl: string }
  | { status: "error"; message: string };

const CACHE_PREFIX = "storycard:compass:";
const DEFAULT_RENDER_SIZE = 560;

/** Mapbox style URL для каждого варианта в chip-bar. */
export const COMPASS_STYLE_URLS: Record<CompassStyleId, string> = {
  dark: "mapbox://styles/mapbox/dark-v11",
  light: "mapbox://styles/mapbox/light-v11",
  streets: "mapbox://styles/mapbox/streets-v12",
  satellite: "mapbox://styles/mapbox/satellite-v9",
};

export interface UseCompassImageArgs {
  /** Ключ кеша — обычно rentalId. */
  cacheKey: string;
  lon: number;
  lat: number;
  /** Пустая строка → хук ничего не делает (токена не пришло). */
  accessToken: string;
  /** Идентификатор стиля из chip-bar. По умолчанию "dark". */
  styleId?: CompassStyleId;
  /** По умолчанию 560 (@2x для 280-пиксельного круга). */
  renderSize?: number;
}

function readCache(key: string): string | null {
  try {
    return sessionStorage.getItem(key);
  } catch {
    // Private mode / iframe — sessionStorage может кинуть. Не критично.
    return null;
  }
}

function writeCache(key: string, dataUrl: string): void {
  try {
    sessionStorage.setItem(key, dataUrl);
  } catch {
    // QuotaExceeded / private mode — игнорируем.
  }
}

export function useCompassImage({
  cacheKey,
  lon,
  lat,
  accessToken,
  styleId = "dark",
  renderSize = DEFAULT_RENDER_SIZE,
}: UseCompassImageArgs): CompassImageState {
  const [state, setState] = useState<CompassImageState>({ status: "idle" });

  useEffect(() => {
    if (!accessToken) return;
    if (!Number.isFinite(lon) || !Number.isFinite(lat)) return;

    const key = `${CACHE_PREFIX}${cacheKey}:${styleId}`;
    const cached = readCache(key);
    if (cached) {
      setState({ status: "ready", dataUrl: cached });
      return;
    }

    setState({ status: "loading" });

    // Оффскрин-контейнер: живёт только на время съёмки. Убираем из DOM
    // сразу после снимка / отмены, чтобы не оставлять WebGL-контекст.
    const container = document.createElement("div");
    container.style.cssText = [
      "position:fixed",
      "left:-99999px",
      "top:0",
      `width:${renderSize}px`,
      `height:${renderSize}px`,
      "pointer-events:none",
    ].join(";");
    document.body.appendChild(container);

    let cancelled = false;
    let map: mapboxgl.Map | null = null;

    const cleanup = () => {
      if (map) {
        try {
          map.remove();
        } catch {
          // повторный cleanup — ok
        }
        map = null;
      }
      if (container.isConnected) container.remove();
    };

    try {
      map = new mapboxgl.Map({
        accessToken,
        container,
        style: COMPASS_STYLE_URLS[styleId],
        center: [lon, lat],
        zoom: 15,
        pitch: 0,
        // bearing здесь не крутим — вращение делает CSS снаружи (виджет).
        bearing: 0,
        interactive: false,
        attributionControl: false,
        preserveDrawingBuffer: true,
      });
    } catch (err) {
      cleanup();
      setState({
        status: "error",
        message: err instanceof Error ? err.message : "map init failed",
      });
      return;
    }

    const localMap = map;

    const onIdle = () => {
      if (cancelled) {
        cleanup();
        return;
      }
      try {
        const dataUrl = localMap.getCanvas().toDataURL("image/png");
        writeCache(key, dataUrl);
        setState({ status: "ready", dataUrl });
      } catch (err) {
        setState({
          status: "error",
          message: err instanceof Error ? err.message : "snapshot failed",
        });
      } finally {
        cleanup();
      }
    };

    const onError = (e: { error?: { message?: string }; message?: string }) => {
      if (cancelled) return;
      const message = e?.error?.message || e?.message || "map error";
      setState({ status: "error", message });
      cleanup();
    };

    localMap.once("idle", onIdle);
    localMap.on("error", onError);

    return () => {
      cancelled = true;
      cleanup();
    };
  }, [cacheKey, lon, lat, accessToken, styleId, renderSize]);

  return state;
}
