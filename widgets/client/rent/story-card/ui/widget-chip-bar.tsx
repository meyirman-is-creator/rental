"use client";

import React from "react";
import type { LucideIcon } from "lucide-react";
import {
  Car,
  CloudSun,
  Compass,
  Gauge,
  MapPin,
  Route,
  SlidersHorizontal,
  Timer,
  Zap,
} from "lucide-react";
import { useTranslations } from "next-intl";
import {
  COMPASS_STYLE_IDS,
  type CompassStyleId,
  type StoryCanvasWidgetData,
  type WidgetKind,
} from "@/entities/client/rent/story-card";
import styles from "./widget-chip-bar.module.scss";

// Chip-bar состоит из двух блоков:
//   1. Горизонтальная лента kinds — toggle add/remove для всех виджетов,
//      кроме компаса (его редактирование — через блок стилей ниже).
//   2. Секция "Стиль компаса" — 4 круглых мини-превью (эскиз-градиенты
//      под соответствующий стиль mapbox). Тап устанавливает вариант
//      компаса (setVariant) и одновременно добавляет виджет на канву,
//      если его там ещё нет.
//
// Показываем только те виджеты, для которых пришли данные (нет weather →
// нет чипа). Компас показывается, если есть compass-data (карта готова).

const CHIP_ORDER: WidgetKind[] = [
  "compass",
  "route",
  "heroSpeed",
  "distance",
  "duration",
  "avgSpeed",
  "weather",
  "specsRow",
];

const ICON_MAP: Record<WidgetKind, LucideIcon> = {
  compass: Compass,
  route: Route,
  heroSpeed: Zap,
  distance: MapPin,
  duration: Timer,
  avgSpeed: Gauge,
  weather: CloudSun,
  specsRow: Car,
};

/** true, если для kind есть данные (виджет можно показать на канве). */
function hasData(kind: WidgetKind, data: StoryCanvasWidgetData): boolean {
  switch (kind) {
    case "compass":
      return !!data.compass;
    case "route":
      return !!data.route;
    case "heroSpeed":
      return !!data.heroSpeed;
    case "distance":
      return !!data.distance;
    case "duration":
      return !!data.duration;
    case "avgSpeed":
      return !!data.avgSpeed;
    case "weather":
      return !!data.weather;
    case "specsRow":
      return !!data.specsRow;
  }
}

interface Props {
  data: StoryCanvasWidgetData;
  isPresent: (kind: WidgetKind) => boolean;
  onToggle: (kind: WidgetKind) => void;
  /** Текущий вариант компаса ("dark" | "light" | "streets" | "satellite"). */
  compassVariant: string | undefined;
  onSetCompassVariant: (styleId: CompassStyleId) => void;
  /** Открывает полноэкранный редактор компаса (живая интерактивная карта). */
  onEditCompass?: () => void;
}

export function WidgetChipBar({
  data,
  isPresent,
  onToggle,
  compassVariant,
  onSetCompassVariant,
  onEditCompass,
}: Props) {
  const t = useTranslations("clientRentStorySticker");
  const availableKinds = CHIP_ORDER.filter((k) => hasData(k, data));
  const compassActive = isPresent("compass") && hasData("compass", data);

  if (availableKinds.length === 0 && !compassActive) return null;

  return (
    <div className={styles.wrap} role="toolbar" aria-label={t("chipBar.title")}>
      {compassActive && (
        <div className={styles.section}>
          <div className={styles.sectionLabel}>{t("chipBar.compass")}</div>
          <div className={styles.styleRow}>
            {COMPASS_STYLE_IDS.map((styleId) => {
              const active = compassVariant === styleId;
              return (
                <button
                  key={styleId}
                  type="button"
                  className={`${styles.styleTile} ${styles[`style_${styleId}`]}`}
                  data-active={active ? "true" : "false"}
                  aria-pressed={active}
                  aria-label={t(`compassStyle.${styleId}`)}
                  title={t(`compassStyle.${styleId}`)}
                  onClick={() => onSetCompassVariant(styleId)}
                >
                  <span className={styles.styleTileMark}>
                    <Compass size={14} strokeWidth={2.2} aria-hidden />
                  </span>
                </button>
              );
            })}
            {onEditCompass && (
              <button
                type="button"
                className={styles.editTile}
                onClick={onEditCompass}
                aria-label={t("editor.editCompass")}
                title={t("editor.editCompass")}
              >
                <SlidersHorizontal size={18} strokeWidth={2.2} aria-hidden />
              </button>
            )}
          </div>
        </div>
      )}

      {availableKinds.length > 0 && (
        <div className={styles.chipRow}>
          {availableKinds.map((kind) => {
            const Icon = ICON_MAP[kind];
            const active = isPresent(kind);
            return (
              <button
                key={kind}
                type="button"
                className={styles.chip}
                data-active={active ? "true" : "false"}
                aria-pressed={active}
                onClick={() => onToggle(kind)}
              >
                <Icon size={16} strokeWidth={2} aria-hidden />
                <span>{t(`chipBar.${kind}`)}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
