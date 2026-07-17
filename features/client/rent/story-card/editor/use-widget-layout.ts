"use client";

import { useCallback, useRef, useState } from "react";
import type {
  CompassSettings,
  RouteSettings,
  WidgetKind,
  WidgetPlacement,
} from "@/entities/client/rent/story-card";

// Стейт раскладки виджетов на канве. Позиции — в процентах от размеров
// канвы (см. entities/.../model/canvas.ts): одно и то же значение
// корректно ложится и в CSS-scaled превью, и в офскрин 1080×1920.
//
// API:
//   move       — drag виджета
//   reset      — вернуть в дефолтный пресет
//   toggle     — chip-bar add/remove
//   setVariant — сменить стиль варианта (для compass это стиль карты)
//   isPresent  — helper для chip-bar (подсветка активного чипа)
//   findByKind — helper: текущий placement виджета (нужен для чтения variant)
//
// LOCKED_KINDS — виджеты, которые нельзя убрать с канвы (toggle/filter
// игнорируется). Логотип брендовый и должен присутствовать на каждой
// расшариваемой карточке.
const LOCKED_KINDS: ReadonlySet<WidgetKind> = new Set(["logo"]);

export interface WidgetLayoutApi {
  widgets: WidgetPlacement[];
  move: (id: string, xPct: number, yPct: number) => void;
  scale: (id: string, scale: number) => void;
  reset: () => void;
  toggle: (kind: WidgetKind) => void;
  setVariant: (kind: WidgetKind, variant: string) => void;
  /** Merge поля в compassSettings placement'а с kind:"compass". */
  patchCompassSettings: (patch: Partial<CompassSettings>) => void;
  /** Merge поля в routeSettings placement'а с kind:"route". */
  patchRouteSettings: (patch: Partial<RouteSettings>) => void;
  isPresent: (kind: WidgetKind) => boolean;
  findByKind: (kind: WidgetKind) => WidgetPlacement | undefined;
}

export function useWidgetLayout(initial: WidgetPlacement[]): WidgetLayoutApi {
  // Держим "исходник" в ref, чтобы reset всегда возвращал именно тот
  // пресет, с которым хук был инициализирован. Toggle тоже берёт
  // дефолтную позицию виджета отсюда — виджет, добавляемый обратно
  // чипом, лежит там же, где в дефолте.
  const initialRef = useRef(initial);
  const [widgets, setWidgets] = useState<WidgetPlacement[]>(initial);

  const move = useCallback((id: string, xPct: number, yPct: number) => {
    setWidgets((prev) =>
      prev.map((w) => (w.id === id ? { ...w, xPct, yPct } : w)),
    );
  }, []);

  const scale = useCallback((id: string, s: number) => {
    setWidgets((prev) =>
      prev.map((w) => (w.id === id ? { ...w, scale: s } : w)),
    );
  }, []);

  const reset = useCallback(() => {
    setWidgets(initialRef.current);
  }, []);

  const toggle = useCallback((kind: WidgetKind) => {
    // Заблокированные виды нельзя убрать с канвы (см. LOCKED_KINDS).
    if (LOCKED_KINDS.has(kind)) return;
    setWidgets((prev) => {
      const has = prev.some((w) => w.kind === kind);
      if (has) return prev.filter((w) => w.kind !== kind);
      const preset = initialRef.current.find((w) => w.kind === kind);
      if (!preset) {
        return [...prev, { id: kind, kind, xPct: 50, yPct: 50 }];
      }
      return [...prev, { ...preset }];
    });
  }, []);

  const setVariant = useCallback((kind: WidgetKind, variant: string) => {
    setWidgets((prev) => {
      const has = prev.some((w) => w.kind === kind);
      if (!has) {
        // Если виджета нет на канве — добавляем его с этим variant'ом
        // из дефолтной позиции. UX: юзер тапает стиль в chip-bar и
        // сразу видит виджет; не обязательно сначала toggle+тап.
        const preset = initialRef.current.find((w) => w.kind === kind);
        if (!preset) {
          return [...prev, { id: kind, kind, xPct: 50, yPct: 50, variant }];
        }
        return [...prev, { ...preset, variant }];
      }
      return prev.map((w) => (w.kind === kind ? { ...w, variant } : w));
    });
  }, []);

  const patchCompassSettings = useCallback(
    (patch: Partial<CompassSettings>) => {
      setWidgets((prev) =>
        prev.map((w) =>
          w.kind === "compass"
            ? { ...w, compassSettings: { ...w.compassSettings, ...patch } }
            : w,
        ),
      );
    },
    [],
  );

  const patchRouteSettings = useCallback(
    (patch: Partial<RouteSettings>) => {
      setWidgets((prev) =>
        prev.map((w) =>
          w.kind === "route"
            ? { ...w, routeSettings: { ...w.routeSettings, ...patch } }
            : w,
        ),
      );
    },
    [],
  );

  const isPresent = useCallback(
    (kind: WidgetKind) => widgets.some((w) => w.kind === kind),
    [widgets],
  );

  const findByKind = useCallback(
    (kind: WidgetKind) => widgets.find((w) => w.kind === kind),
    [widgets],
  );

  return {
    widgets,
    move,
    scale,
    reset,
    toggle,
    setVariant,
    patchCompassSettings,
    patchRouteSettings,
    isPresent,
    findByKind,
  };
}
