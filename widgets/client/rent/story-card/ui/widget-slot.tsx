"use client";

import React from "react";
import type { WidgetPlacement } from "@/entities/client/rent/story-card";
import { usePointerDrag } from "@/features/client/rent/story-card";
import styles from "./widget-slot.module.scss";

// Абсолютно позиционированная обёртка виджета. В preview включён pointer
// drag + pinch-zoom (два пальца → scale); в render — статичное
// позиционирование + фиксированный scale (снимок делается html-to-image
// в состоянии, куда его двинул юзер).
// touchAction: none обязателен, иначе на мобильных touch будет перехвачен
// браузером как scroll и второй pointer не придёт (значит нет pinch).

interface Props {
  placement: WidgetPlacement;
  /** Ref на inner .canvas — источник CSS-размеров для расчёта drag delta. */
  canvasRef: React.RefObject<HTMLElement | null>;
  draggable: boolean;
  onMove?: (id: string, xPct: number, yPct: number) => void;
  onScale?: (id: string, scale: number) => void;
  children: React.ReactNode;
}

export function WidgetSlot({
  placement,
  canvasRef,
  draggable,
  onMove,
  onScale,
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

  return (
    <div
      className={canDrag ? styles.slotDraggable : styles.slot}
      style={{
        top: `${placement.yPct}%`,
        left: `${placement.xPct}%`,
        transform,
      }}
      onPointerDown={canDrag ? drag.onPointerDown : undefined}
      onPointerMove={canDrag ? drag.onPointerMove : undefined}
      onPointerUp={canDrag ? drag.onPointerUp : undefined}
      onPointerCancel={canDrag ? drag.onPointerUp : undefined}
    >
      {children}
    </div>
  );
}
