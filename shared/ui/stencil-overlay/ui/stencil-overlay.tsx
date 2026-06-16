"use client";

import React from "react";
import { createPortal } from "react-dom";
import type { StencilConfig } from "@/shared/types/stencil";

interface StencilOverlayProps {
  stencil?: StencilConfig | null;
  visible: boolean;
  /** Подсказка под рамкой. Локализуется у потребителя — оверлей translation-агностичен. */
  instruction?: string;
}

// Полноэкранный портал с рамкой/овалом для нативной камеры. Затемнение фона
// выкручиваем через "вырезающий" box-shadow на самой рамке (`0 0 0 9999px`)
// — это даёт чистый contrast cut-out без второго canvas/svg-слоя.
//
// Виден только пока активен `visible`. Размеры в `vw/vh` — оверлей живёт
// поверх натив-камеры в WebView, где fixed-viewport совпадает с экраном.
export function StencilOverlay({
  stencil,
  visible,
  instruction,
}: StencilOverlayProps) {
  if (!visible || !stencil) return null;

  const rect = stencil.rect ?? {};
  const circle = stencil.circle ?? {};
  const rectWidth = rect.widthPct ?? 80;
  const rectAspect = rect.aspect ?? 1.58;
  const rectRadius = rect.borderRadiusPct ?? 3;
  const rectOffsetY = rect.offsetYPct ?? 0;
  const circDia = circle.diameterPct ?? 55;
  const circOffsetY = circle.offsetYPct ?? 0;

  const content = (
    <div
      className="fixed inset-0 z-[9999] pointer-events-none"
      style={{ position: "fixed" }}
    >
      <div className="absolute inset-0 bg-black/45" />
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="relative w-full h-full">
          {(stencil.type === "circle" || stencil.type === "rect+circle") && (
            <div
              className="absolute left-1/2 -translate-x-1/2 border-2 border-white/90 rounded-full"
              style={{
                width: `${circDia}vw`,
                height: `${circDia}vw`,
                top: `calc(50% + ${circOffsetY}vh - ${circDia / 2}vw)`,
                boxShadow: "0 0 0 9999px rgba(0,0,0,0.35)",
              }}
            />
          )}
          {(stencil.type === "rect" || stencil.type === "rect+circle") && (
            <div
              className="absolute left-1/2 -translate-x-1/2 border-2 border-white/90"
              style={{
                width: `${rectWidth}vw`,
                height: `calc(${rectWidth}vw / ${rectAspect})`,
                borderRadius: `${rectRadius}%`,
                top: `calc(50% + ${rectOffsetY}vh - ((${rectWidth}vw / ${rectAspect}) / 2))`,
                boxShadow: "0 0 0 9999px rgba(0,0,0,0.35)",
              }}
            />
          )}
        </div>
      </div>
      {instruction ? (
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-center text-white/95 text-sm px-4">
          {instruction}
        </div>
      ) : null}
    </div>
  );

  return typeof document !== "undefined"
    ? createPortal(content, document.body)
    : null;
}
