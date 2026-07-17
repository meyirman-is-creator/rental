"use client";

import { useCallback, useRef, useState } from "react";

// Интерактивное фото-фон: pan одним пальцем, pinch-zoom двумя пальцами.
// Работает как в Instagram Stories — юзер таскает фото под виджетами.
//
// Форма стейта:
//   scale — множитель (1.0 = cover-crop как есть; >1 = ближе; <1 = дальше)
//   xPct  — смещение по X от центра, в % ширины канвы (0 = центр)
//   yPct  — смещение по Y от центра, в % высоты канвы (0 = центр)
//
// Проценты — чтобы CSS transform одинаково лег в превью и в офскрин 1080×1920
// (единый источник правды StoryCanvas). Стейт живёт здесь, применяется
// снаружи через прокидку transform в <img>.

export interface PhotoTransform {
  scale: number;
  xPct: number;
  yPct: number;
}

const DEFAULT_TRANSFORM: PhotoTransform = { scale: 1, xPct: 0, yPct: 0 };

const SCALE_MIN = 1;      // меньше 1 не даём — иначе появятся "чёрные поля"
const SCALE_MAX = 4;

export interface UsePhotoTransformArgs {
  /** Ref канвы (внутренний .canvas) — источник CSS-размеров. Нужен для
   *  корректной конверсии delta в проценты. */
  canvasRef: React.RefObject<HTMLElement | null>;
}

export interface PhotoTransformApi {
  transform: PhotoTransform;
  reset: () => void;
  /** Handlers для контейнера фото — пробрасываются на элемент. */
  onPointerDown: (e: React.PointerEvent<HTMLElement>) => void;
  onPointerMove: (e: React.PointerEvent<HTMLElement>) => void;
  onPointerUp: (e: React.PointerEvent<HTMLElement>) => void;
}

interface DragStart {
  pointerId: number;
  clientX: number;
  clientY: number;
  startXPct: number;
  startYPct: number;
  rectW: number;
  rectH: number;
}

interface PinchStart {
  distance: number;
  startScale: number;
}

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

function distance(
  a: { x: number; y: number },
  b: { x: number; y: number },
): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export function usePhotoTransform({
  canvasRef,
}: UsePhotoTransformArgs): PhotoTransformApi {
  const [transform, setTransform] = useState<PhotoTransform>(DEFAULT_TRANSFORM);
  const dragRef = useRef<DragStart | null>(null);
  const pinchRef = useRef<PinchStart | null>(null);
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());

  const reset = useCallback(() => setTransform(DEFAULT_TRANSFORM), []);

  const onPointerDown = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      const rect = canvasRef.current?.getBoundingClientRect();
      if (!rect || rect.width === 0 || rect.height === 0) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (pointersRef.current.size >= 2) {
        // Второй палец — стартуем pinch, drag прерываем.
        const pts = Array.from(pointersRef.current.values());
        pinchRef.current = {
          distance: distance(pts[0], pts[1]),
          startScale: transform.scale,
        };
        dragRef.current = null;
      } else {
        dragRef.current = {
          pointerId: e.pointerId,
          clientX: e.clientX,
          clientY: e.clientY,
          startXPct: transform.xPct,
          startYPct: transform.yPct,
          rectW: rect.width,
          rectH: rect.height,
        };
      }
      e.preventDefault();
    },
    [canvasRef, transform.scale, transform.xPct, transform.yPct],
  );

  const onPointerMove = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      const known = pointersRef.current.get(e.pointerId);
      if (!known) return;
      pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

      // Pinch: перерасчёт scale по текущей дистанции.
      const pinch = pinchRef.current;
      if (pinch && pointersRef.current.size >= 2) {
        const pts = Array.from(pointersRef.current.values());
        const dist = distance(pts[0], pts[1]);
        if (pinch.distance > 0) {
          const rawScale = pinch.startScale * (dist / pinch.distance);
          setTransform((t) => ({
            ...t,
            scale: clamp(rawScale, SCALE_MIN, SCALE_MAX),
          }));
        }
        return;
      }

      // Pan: только если pinch не активен.
      const drag = dragRef.current;
      if (!drag || drag.pointerId !== e.pointerId) return;
      const dxPct = ((e.clientX - drag.clientX) / drag.rectW) * 100;
      const dyPct = ((e.clientY - drag.clientY) / drag.rectH) * 100;
      setTransform((t) => ({
        ...t,
        xPct: drag.startXPct + dxPct,
        yPct: drag.startYPct + dyPct,
      }));
    },
    [],
  );

  const onPointerUp = useCallback((e: React.PointerEvent<HTMLElement>) => {
    pointersRef.current.delete(e.pointerId);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // элемент уже размонтирован — ok
    }
    if (dragRef.current?.pointerId === e.pointerId) dragRef.current = null;
    if (pointersRef.current.size < 2) pinchRef.current = null;
  }, []);

  return { transform, reset, onPointerDown, onPointerMove, onPointerUp };
}
