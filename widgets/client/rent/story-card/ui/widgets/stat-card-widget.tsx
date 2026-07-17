import React from "react";
import type { LucideIcon } from "lucide-react";
import { Cloud, CloudRain, CloudSnow, CloudSun, Gauge, MapPin, Timer, Zap } from "lucide-react";
import styles from "./stat-card-widget.module.scss";

// Универсальная пилюля-статистика: иконка + подпись + значение + юнит.
// Из неё собираются DistancePill / DurationPill / AvgSpeedPill / WeatherPill —
// каждый пресет знает, откуда брать данные и как их отформатировать. Сам
// StatCardWidget про данные ничего не знает — чистая презентация.
//
// Фон плашки цикличный (none/solid/translucent), как у LogoWidget:
// пробрасывается снаружи как placement.variant, тап на канве переключает
// (см. story-canvas onWidgetTap).

export type StatCardBackground = "none" | "solid" | "translucent";
export const STAT_CARD_BG_CYCLE: readonly StatCardBackground[] = [
  "none",
  "solid",
  "translucent",
];

interface StatCardWidgetProps {
  Icon: LucideIcon;
  label: string;
  value: string;
  unit?: string;
  bg?: StatCardBackground;
}

export function StatCardWidget({
  Icon,
  label,
  value,
  unit,
  bg = "none",
}: StatCardWidgetProps) {
  return (
    <div className={styles.card} data-bg={bg}>
      <div className={styles.iconWrap}>
        <Icon size={26} strokeWidth={2} aria-hidden />
      </div>
      <div className={styles.text}>
        <div className={styles.label}>{label}</div>
        <div className={styles.valueRow}>
          <span className={styles.value}>{value}</span>
          {unit && <span className={styles.unit}>{unit}</span>}
        </div>
      </div>
    </div>
  );
}

// ─────────────── Пресеты — «умные» только в плане маппинга полей ───────────

// Не считаем ничего — бэк отдаёт готовые числа (по требованию промпта).
// Форматируем только представление (округление, разделитель тысяч).

function formatKm(km: number): string {
  // 12.4 → "12,4"; 100.0 → "100"
  const rounded = Math.round(km * 10) / 10;
  return rounded % 1 === 0 ? String(rounded) : rounded.toFixed(1).replace(".", ",");
}

function formatMin(min: number): string {
  if (min < 60) return `${Math.round(min)}`;
  const h = Math.floor(min / 60);
  const m = Math.round(min % 60);
  return m === 0 ? `${h}ч` : `${h}ч ${m}`;
}

export function DistancePill({
  valueKm,
  label,
  bg,
}: {
  valueKm: number;
  label: string;
  bg?: StatCardBackground;
}) {
  return (
    <StatCardWidget
      Icon={MapPin}
      label={label}
      value={formatKm(valueKm)}
      unit="км"
      bg={bg}
    />
  );
}

export function DurationPill({
  valueMin,
  label,
  bg,
}: {
  valueMin: number;
  label: string;
  bg?: StatCardBackground;
}) {
  const isHours = valueMin >= 60;
  return (
    <StatCardWidget
      Icon={Timer}
      label={label}
      value={formatMin(valueMin)}
      unit={isHours ? undefined : "мин"}
      bg={bg}
    />
  );
}

export function AvgSpeedPill({
  valueKmh,
  label,
  bg,
}: {
  valueKmh: number;
  label: string;
  bg?: StatCardBackground;
}) {
  return (
    <StatCardWidget
      Icon={Gauge}
      label={label}
      value={String(Math.round(valueKmh))}
      unit="км/ч"
      bg={bg}
    />
  );
}

function weatherIcon(condition: string): LucideIcon {
  const key = condition.toLowerCase();
  if (key === "clear" || key === "sunny") return CloudSun; // ясно с оттенком
  if (key === "rain" || key === "drizzle") return CloudRain;
  if (key === "snow") return CloudSnow;
  if (key === "storm" || key === "thunder") return Zap;
  return Cloud;
}

export function WeatherPill({
  tempC,
  condition,
  label,
  bg,
}: {
  tempC: number;
  condition: string;
  label: string;
  bg?: StatCardBackground;
}) {
  const Icon = weatherIcon(condition);
  const sign = tempC > 0 ? "+" : "";
  return (
    <StatCardWidget
      Icon={Icon}
      label={label}
      value={`${sign}${Math.round(tempC)}`}
      unit="°C"
      bg={bg}
    />
  );
}
