"use client";

import React, { useRef } from "react";
import type { WidgetPlacement } from "@/entities/client/rent/story-card";
import { usePointerDrag } from "@/features/client/rent/story-card";
import styles from "./widget-slot.module.scss";

// Абсолютно позиционированная обёртка виджета. В preview включён pointer
// drag + pinch-zoom (два пальца → scale); в render — статичное
// позиционирование + фиксированный scale (снимок делается html-to-image
// в состоянии, куда его двинул юзер).
// touchAction: none обязателен, иначе на мобильных touch будет перехвачен
// браузером как scroll и второй pointer не придёт (значит нет pinch).
//
// Тап (короткий клик без drag) — отдельно от drag: e.preventDefault на
// pointerdown ломает нативный click, поэтому детектим тап через дельту
// pointerdown→pointerup < TAP_MAX_DISTANCE. Используется, например, для
// цикла фона у логотипа.

const TAP_MAX_DISTANCE = 8; // px

interface Props {
  placement: WidgetPlacement;
  /** Ref на inner .canvas — источник CSS-размеров для расчёта drag delta. */
  canvasRef: React.RefObject<HTMLElement | null>;
  draggable: boolean;
  onMove?: (id: string, xPct: number, yPct: number) => void;
  onScale?: (id: string, scale: number) => void;
  /** Короткий тап без движения — не drag. */
  onTap?: (id: string) => void;
  children: React.ReactNode;
}

interface TapState {
  x: number;
  y: number;
  moved: boolean;
}

export function WidgetSlot({
  placement,
  canvasRef,
  draggable,
  onMove,
  onScale,
  onTap,
  children,
}: Props) {
  // Хук всегда вызывается — правило хуков. Handlers привязываем только
  // если draggable+onMove; иначе передаём undefined, чтобы render-режим
  // не таскал лишних callback'ов на снимке.
  const noop = React.useCallback(() => {}, []);
  const drag = usePointerDrag({
    canvasRef,
    placement,
    onMove: onMove ?? noop,
    onScale: onScale,
  });

  const canDrag = draggable && !!onMove;
  const scale = placement.scale ?? 1;
  const transform =
    scale === 1
      ? "translate(-50%, -50%)"
      : `translate(-50%, -50%) scale(${scale})`;

  // Тап-детектор: живёт поверх drag'а, чтобы не переписывать usePointerDrag.
  // Первый pointerdown фиксирует старт, любое движение >TAP_MAX_DISTANCE
  // сбрасывает флаг. На pointerup, если moved=false и onTap задан — вызываем.
  const tapRef = useRef<TapState | null>(null);

  const handleDown = (e: React.PointerEvent<HTMLElement>) => {
    if (onTap) tapRef.current = { x: e.clientX, y: e.clientY, moved: false };
    drag.onPointerDown(e);
  };

  const handleMove = (e: React.PointerEvent<HTMLElement>) => {
    const t = tapRef.current;
    if (t && !t.moved) {
      const dx = e.clientX - t.x;
      const dy = e.clientY - t.y;
      if (Math.hypot(dx, dy) > TAP_MAX_DISTANCE) t.moved = true;
    }
    drag.onPointerMove(e);
  };

  const handleUp = (e: React.PointerEvent<HTMLElement>) => {
    const t = tapRef.current;
    drag.onPointerUp(e);
    if (t && !t.moved && onTap) onTap(placement.id);
    tapRef.current = null;
  };

  return (
    <div
      className={canDrag ? styles.slotDraggable : styles.slot}
      style={{
        top: `${placement.yPct}%`,
        left: `${placement.xPct}%`,
        transform,
      }}
      onPointerDown={canDrag ? handleDown : undefined}
      onPointerMove={canDrag ? handleMove : undefined}
      onPointerUp={canDrag ? handleUp : undefined}
      onPointerCancel={canDrag ? handleUp : undefined}
    >
      {children}
    </div>
  );
}
