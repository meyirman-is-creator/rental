"use client";

import React from "react";
import type { LucideIcon } from "lucide-react";
import {
  Car,
  CloudSun,
  Compass,
  Gauge,
  MapPin,
  Minus,
  Plus,
  Route,
  SlidersHorizontal,
  Timer,
  Zap,
} from "lucide-react";
import { useTranslations } from "next-intl";
import type {
  StoryCanvasWidgetData,
  WidgetKind,
  WidgetPlacement,
} from "@/entities/client/rent/story-card";
import styles from "./widget-chip-bar.module.scss";

// Chip-bar: три горизонтальные секции круглых тайлов (см. .styleTile).
//   1. "Компас": edit-кнопка + минус/плюс масштаба + toggle компаса.
//   2. "Карта": edit-кнопка + минус/плюс масштаба + toggle маршрута.
//   3. "Виджеты": остальные kinds (heroSpeed/distance/duration/...).
// Тайлы визуально повторяют компас-диск (тёмный фон + светлый бордер).
// Активный тайл — с акцентным бордером, неактивный — приглушённый.

// route теперь имеет свою секцию, из общего списка убран.
const OTHER_KINDS: WidgetKind[] = [
  "heroSpeed",
  "distance",
  "duration",
  "avgSpeed",
  "weather",
  "specsRow",
];

const ICON_MAP: Record<WidgetKind, LucideIcon> = {
  logo: Compass, // не показывается в chip-bar; заглушка ради Record-полноты
  compass: Compass,
  route: Route,
  heroSpeed: Zap,
  distance: MapPin,
  duration: Timer,
  avgSpeed: Gauge,
  weather: CloudSun,
  specsRow: Car,
};

// Шаг масштабирования кнопкой +/-. Границы MIN/MAX совпадают с
// use-pointer-drag (pinch-zoom), чтобы после клика на «+» pinch не
// разъезжался.
const SCALE_STEP = 0.15;
const SCALE_MIN = 0.5;
const SCALE_MAX = 3;

/** true, если для kind есть данные (виджет можно показать на канве). */
function hasData(kind: WidgetKind, data: StoryCanvasWidgetData): boolean {
  switch (kind) {
    case "logo":
      // Logo не появляется в chip-bar (не в OTHER_KINDS), но exhaustive
      // switch требует ветку.
      return false;
    case "compass":
      return true;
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

function clampScale(value: number, current: number): number {
  return Math.max(SCALE_MIN, Math.min(SCALE_MAX, current + value));
}

interface Props {
  data: StoryCanvasWidgetData;
  isPresent: (kind: WidgetKind) => boolean;
  onToggle: (kind: WidgetKind) => void;
  /** Текущий compass placement — нужен для +/- масштаба. */
  compassPlacement: WidgetPlacement | undefined;
  onScaleCompass: (id: string, scale: number) => void;
  /** Открывает полноэкранный редактор компаса. */
  onEditCompass?: () => void;
  /** Текущий route placement — нужен для +/- масштаба. */
  routePlacement: WidgetPlacement | undefined;
  onScaleRoute: (id: string, scale: number) => void;
  /** Открывает редактор карты (стиль, цвет полилайна, пины). */
  onEditRoute?: () => void;
}

export function WidgetChipBar({
  data,
  isPresent,
  onToggle,
  compassPlacement,
  onScaleCompass,
  onEditCompass,
  routePlacement,
  onScaleRoute,
  onEditRoute,
}: Props) {
  const t = useTranslations("clientRentStorySticker");
  const availableOtherKinds = OTHER_KINDS.filter((k) => hasData(k, data));

  const compassActive = isPresent("compass");
  const compassScale = compassPlacement?.scale ?? 1;

  const routeAvailable = hasData("route", data);
  const routeActive = isPresent("route") && routeAvailable;
  const routeScale = routePlacement?.scale ?? 1;

  const bumpCompass = (delta: number) => {
    if (!compassPlacement) return;
    onScaleCompass(compassPlacement.id, clampScale(delta, compassScale));
  };
  const bumpRoute = (delta: number) => {
    if (!routePlacement) return;
    onScaleRoute(routePlacement.id, clampScale(delta, routeScale));
  };

  const CompassIcon = ICON_MAP.compass;
  const RouteIcon = ICON_MAP.route;

  return (
    <div className={styles.wrap} role="toolbar" aria-label={t("chipBar.title")}>
      {/* ────────── Секция «Компас» ────────── */}
      <div className={styles.section}>
        <div className={styles.sectionLabel}>{t("chipBar.compass")}</div>
        <div className={styles.chipRow}>
          {onEditCompass && (
            <button
              type="button"
              className={styles.editTile}
              onClick={onEditCompass}
              aria-label={t("editor.editCompass")}
              title={t("editor.editCompass")}
            >
              <SlidersHorizontal size={20} strokeWidth={2.2} aria-hidden />
            </button>
          )}

          <button
            type="button"
            className={styles.editTile}
            onClick={() => bumpCompass(-SCALE_STEP)}
            disabled={!compassActive || compassScale <= SCALE_MIN + 1e-3}
            aria-label={t("editor.compassScaleDown")}
            title={t("editor.compassScaleDown")}
          >
            <Minus size={20} strokeWidth={2.4} aria-hidden />
          </button>

          <button
            type="button"
            className={styles.editTile}
            onClick={() => bumpCompass(SCALE_STEP)}
            disabled={!compassActive || compassScale >= SCALE_MAX - 1e-3}
            aria-label={t("editor.compassScaleUp")}
            title={t("editor.compassScaleUp")}
          >
            <Plus size={20} strokeWidth={2.4} aria-hidden />
          </button>

          <button
            type="button"
            className={styles.styleTile}
            data-active={compassActive ? "true" : "false"}
            aria-pressed={compassActive}
            aria-label={t("chipBar.compass")}
            title={t("chipBar.compass")}
            onClick={() => onToggle("compass")}
          >
            <span className={styles.styleTileMark}>
              <CompassIcon size={16} strokeWidth={2.2} aria-hidden />
            </span>
          </button>
        </div>
      </div>

      {/* ────────── Секция «Карта» ────────── */}
      {routeAvailable && (
        <div className={styles.section}>
          <div className={styles.sectionLabel}>{t("chipBar.route")}</div>
          <div className={styles.chipRow}>
            {onEditRoute && (
              <button
                type="button"
                className={styles.editTile}
                onClick={onEditRoute}
                aria-label={t("editor.editRoute")}
                title={t("editor.editRoute")}
              >
                <SlidersHorizontal size={20} strokeWidth={2.2} aria-hidden />
              </button>
            )}

            <button
              type="button"
              className={styles.editTile}
              onClick={() => bumpRoute(-SCALE_STEP)}
              disabled={!routeActive || routeScale <= SCALE_MIN + 1e-3}
              aria-label={t("editor.routeScaleDown")}
              title={t("editor.routeScaleDown")}
            >
              <Minus size={20} strokeWidth={2.4} aria-hidden />
            </button>

            <button
              type="button"
              className={styles.editTile}
              onClick={() => bumpRoute(SCALE_STEP)}
              disabled={!routeActive || routeScale >= SCALE_MAX - 1e-3}
              aria-label={t("editor.routeScaleUp")}
              title={t("editor.routeScaleUp")}
            >
              <Plus size={20} strokeWidth={2.4} aria-hidden />
            </button>

            <button
              type="button"
              className={styles.styleTile}
              data-active={routeActive ? "true" : "false"}
              aria-pressed={routeActive}
              aria-label={t("chipBar.route")}
              title={t("chipBar.route")}
              onClick={() => onToggle("route")}
            >
              <span className={styles.styleTileMark}>
                <RouteIcon size={16} strokeWidth={2.2} aria-hidden />
              </span>
            </button>
          </div>
        </div>
      )}

      {/* ────────── Секция «Виджеты» ────────── */}
      {availableOtherKinds.length > 0 && (
        <div className={styles.section}>
          <div className={styles.sectionLabel}>{t("chipBar.title")}</div>
          <div className={styles.chipRow}>
            {availableOtherKinds.map((kind) => {
              const Icon = ICON_MAP[kind];
              const active = isPresent(kind);
              return (
                <button
                  key={kind}
                  type="button"
                  className={styles.styleTile}
                  data-active={active ? "true" : "false"}
                  aria-pressed={active}
                  aria-label={t(`chipBar.${kind}`)}
                  title={t(`chipBar.${kind}`)}
                  onClick={() => onToggle(kind)}
                >
                  <span className={styles.styleTileMark}>
                    <Icon size={16} strokeWidth={2.2} aria-hidden />
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
