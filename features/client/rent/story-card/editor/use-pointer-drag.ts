"use client";

import { useCallback, useRef } from "react";
import type { WidgetPlacement } from "@/entities/client/rent/story-card";

// Pointer-based drag + pinch-zoom для одного виджета на канве.
//
// Один палец  → drag: обновляет xPct/yPct через onMove (clamp 0..100).
// Два пальца  → pinch-zoom: считаем текущую дистанцию между указателями,
//               делим на исходную → множитель scale (clamp MIN..MAX).
//               Позиция в момент pinch не двигается.
//
// touchAction: 'none' на элементе обязателен (WidgetSlot). setPointerCapture —
// чтобы drag не терялся, когда указатель выходит за границы слота.
// getBoundingClientRect канвы уже возвращает CSS-размеры (transform: scale в
// превью учтён), поэтому конверсия delta в проценты корректная без ручной
// поправки на scale.

const SCALE_MIN = 0.5;
const SCALE_MAX = 3;

export interface UsePointerDragArgs {
  /** Обёртка канвы в CSS-размерах (после scale). */
  canvasRef: React.RefObject<HTMLElement | null>;
  placement: WidgetPlacement;
  onMove: (id: string, xPct: number, yPct: number) => void;
  /** Опциональный колбэк для pinch-zoom. Если не задан — pinch отключён. */
  onScale?: (id: string, scale: number) => void;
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

export function usePointerDrag({
  canvasRef,
  placement,
  onMove,
  onScale,
}: UsePointerDragArgs) {
  const dragRef = useRef<DragStart | null>(null);
  const pinchRef = useRef<PinchStart | null>(null);
  // Активные указатели на элементе — нужны для pinch (2 пальца минимум).
  // Ключ — pointerId, значение — последние координаты клиента.
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());

  const distance = (a: { x: number; y: number }, b: { x: number; y: number }) =>
    Math.hypot(a.x - b.x, a.y - b.y);

  const onPointerDown = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      const rect = canvasRef.current?.getBoundingClientRect();
      if (!rect || rect.width === 0 || rect.height === 0) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

      // Второй палец — стартуем pinch, drag прерываем.
      if (pointersRef.current.size >= 2 && onScale) {
        const pts = Array.from(pointersRef.current.values());
        pinchRef.current = {
          distance: distance(pts[0], pts[1]),
          startScale: placement.scale ?? 1,
        };
        dragRef.current = null;
      } else {
        dragRef.current = {
          pointerId: e.pointerId,
          clientX: e.clientX,
          clientY: e.clientY,
          startXPct: placement.xPct,
          startYPct: placement.yPct,
          rectW: rect.width,
          rectH: rect.height,
        };
      }
      e.preventDefault();
    },
    [canvasRef, placement.xPct, placement.yPct, placement.scale, onScale],
  );

  const onPointerMove = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      const known = pointersRef.current.get(e.pointerId);
      if (!known) return;
      pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

      // Pinch: перерасчёт scale по текущей дистанции.
      const pinch = pinchRef.current;
      if (pinch && pointersRef.current.size >= 2 && onScale) {
        const pts = Array.from(pointersRef.current.values());
        const dist = distance(pts[0], pts[1]);
        if (pinch.distance > 0) {
          const raw = pinch.startScale * (dist / pinch.distance);
          onScale(placement.id, clamp(raw, SCALE_MIN, SCALE_MAX));
        }
        return;
      }

      // Drag: только если pinch не активен.
      const drag = dragRef.current;
      if (!drag || drag.pointerId !== e.pointerId) return;
      const dxPct = ((e.clientX - drag.clientX) / drag.rectW) * 100;
      const dyPct = ((e.clientY - drag.clientY) / drag.rectH) * 100;
      const nextX = clamp(drag.startXPct + dxPct, 0, 100);
      const nextY = clamp(drag.startYPct + dyPct, 0, 100);
      onMove(placement.id, nextX, nextY);
    },
    [onMove, onScale, placement.id],
  );

  const onPointerUp = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      pointersRef.current.delete(e.pointerId);
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // элемент уже размонтирован — ok
      }
      if (dragRef.current?.pointerId === e.pointerId) dragRef.current = null;
      // Переход pinch → drag: если из двух пальцев остался один — пусть
      // не «застревает», а продолжает как drag с текущей позиции.
      if (pinchRef.current && pointersRef.current.size === 1) {
        pinchRef.current = null;
        const rect = canvasRef.current?.getBoundingClientRect();
        if (rect && rect.width > 0 && rect.height > 0) {
          const [remainingId, pt] = Array.from(pointersRef.current.entries())[0];
          dragRef.current = {
            pointerId: remainingId,
            clientX: pt.x,
            clientY: pt.y,
            startXPct: placement.xPct,
            startYPct: placement.yPct,
            rectW: rect.width,
            rectH: rect.height,
          };
        }
      } else if (pointersRef.current.size < 2) {
        pinchRef.current = null;
      }
    },
    [canvasRef, placement.xPct, placement.yPct],
  );

  return { onPointerDown, onPointerMove, onPointerUp };
}
