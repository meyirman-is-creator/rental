import React, { useId, useMemo } from "react";
import styles from "./hero-speed-widget.module.scss";

// Хиро-скорость с тремя визуальными вариантами:
//   * classic — полудуга-спидометр с иглой и подписями шкалы
//   * digital — крупная цифра в chevrons-стиле, без дуги (минимализм)
//   * radial  — полный круг с progress-ring и цифрой по центру
// Юзер циклит вариант тапом по виджету (см. story-editor onWidgetTap
// для heroSpeed). placement.variant хранит текущий выбор.
//
// Логика значения (одинаковая для всех вариантов):
//   * currentKmh > 0 → отображаем текущую скорость
//   * currentKmh = 0 → показываем topKmh как «ТОП»
// Так после аренды карточка не выглядит скучным «0 км/ч».

export type HeroSpeedVariant = "classic" | "digital" | "radial";
export const HERO_SPEED_VARIANT_CYCLE: readonly HeroSpeedVariant[] = [
  "classic",
  "digital",
  "radial",
];

export interface HeroSpeedWidgetProps {
  currentKmh: number;
  topKmh: number;
  labelUnit: string; // "КМ/Ч"
  labelTopPrefix: string; // "ТОП"
  variant?: HeroSpeedVariant;
}

// Верхняя граница шкалы кратна 60, чтобы игла не улетала в самый конец.
function scaleMaxFor(value: number): number {
  const steps = [60, 120, 180, 240, 300];
  for (const s of steps) if (value <= s * 0.95) return s;
  return Math.ceil(value / 60) * 60;
}

function polar(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = (Math.PI * angleDeg) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy - r * Math.sin(rad),
  };
}

export function HeroSpeedWidget({
  currentKmh,
  topKmh,
  labelUnit,
  labelTopPrefix,
  variant = "classic",
}: HeroSpeedWidgetProps) {
  const isTopMode = currentKmh <= 0;
  const displayValue = isTopMode ? Math.round(topKmh) : Math.round(currentKmh);
  const scaleMax = scaleMaxFor(Math.max(topKmh, displayValue, 60));
  const ratio = Math.max(0, Math.min(1, displayValue / scaleMax));

  if (variant === "digital") {
    return (
      <DigitalHero
        displayValue={displayValue}
        isTopMode={isTopMode}
        topKmh={Math.round(topKmh)}
        labelUnit={labelUnit}
        labelTopPrefix={labelTopPrefix}
      />
    );
  }
  if (variant === "radial") {
    return (
      <RadialHero
        displayValue={displayValue}
        isTopMode={isTopMode}
        topKmh={Math.round(topKmh)}
        ratio={ratio}
        labelUnit={labelUnit}
        labelTopPrefix={labelTopPrefix}
      />
    );
  }
  return (
    <ClassicHero
      displayValue={displayValue}
      isTopMode={isTopMode}
      ratio={ratio}
      scaleMax={scaleMax}
      labelUnit={labelUnit}
      labelTopPrefix={labelTopPrefix}
    />
  );
}

// ─────────────────────────── classic (полудуга) ─────────────────────────────

function ClassicHero({
  displayValue,
  isTopMode,
  ratio,
  scaleMax,
  labelUnit,
  labelTopPrefix,
}: {
  displayValue: number;
  isTopMode: boolean;
  ratio: number;
  scaleMax: number;
  labelUnit: string;
  labelTopPrefix: string;
}) {
  const gradId = useId();
  const W = 620;
  const H = 360;
  const CX = W / 2;
  const CY = H - 40;
  const R = 240;
  const startAngle = 180;
  const endAngle = 0;
  const needleAngle = startAngle - ratio * (startAngle - endAngle);

  const p0 = polar(CX, CY, R, startAngle);
  const p1 = polar(CX, CY, R, endAngle);
  const arcPath = `M${p0.x} ${p0.y} A ${R} ${R} 0 0 1 ${p1.x} ${p1.y}`;
  const pActive = polar(CX, CY, R, needleAngle);
  const activePath = `M${p0.x} ${p0.y} A ${R} ${R} 0 0 1 ${pActive.x} ${pActive.y}`;

  const ticks = useMemo(() => {
    return Array.from({ length: 6 }, (_, i) => {
      const t = i / 5;
      const angle = startAngle - t * (startAngle - endAngle);
      const outer = polar(CX, CY, R + 14, angle);
      const inner = polar(CX, CY, R - 14, angle);
      const label = polar(CX, CY, R - 40, angle);
      return {
        outer,
        inner,
        label,
        value: Math.round(t * scaleMax),
      };
    });
  }, [scaleMax]);

  const needleTipR = R - 14;
  const needleTip = polar(CX, CY, needleTipR, needleAngle);

  return (
    <div className={styles.wrap} data-variant="classic">
      <div className={styles.labelTop}>{isTopMode ? labelTopPrefix : " "}</div>
      <svg
        className={styles.gauge}
        viewBox={`0 0 ${W} ${H}`}
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#3ddc84" />
            <stop offset="0.55" stopColor="#f5c518" />
            <stop offset="1" stopColor="#ff3b30" />
          </linearGradient>
        </defs>
        <path
          d={arcPath}
          stroke="rgba(255,255,255,0.14)"
          strokeWidth={26}
          strokeLinecap="round"
          fill="none"
        />
        {ratio > 0 && (
          <path
            d={activePath}
            stroke={`url(#${gradId})`}
            strokeWidth={26}
            strokeLinecap="round"
            fill="none"
          />
        )}
        {ticks.map((tk, idx) => (
          <g key={idx}>
            <line
              x1={tk.inner.x}
              y1={tk.inner.y}
              x2={tk.outer.x}
              y2={tk.outer.y}
              stroke="rgba(255,255,255,0.75)"
              strokeWidth={idx % 5 === 0 ? 3 : 2}
              strokeLinecap="round"
            />
            <text
              x={tk.label.x}
              y={tk.label.y}
              fill="rgba(255,255,255,0.9)"
              fontSize={20}
              fontWeight={700}
              textAnchor="middle"
              dominantBaseline="middle"
            >
              {tk.value}
            </text>
          </g>
        ))}
        <line
          x1={CX}
          y1={CY}
          x2={needleTip.x}
          y2={needleTip.y}
          stroke="#F17C17"
          strokeWidth={8}
          strokeLinecap="round"
          filter="drop-shadow(0 2px 4px rgba(0,0,0,0.5))"
        />
        <circle cx={CX} cy={CY} r={20} fill="#0a0a0a" stroke="#fff" strokeWidth={3} />
        <circle cx={CX} cy={CY} r={6} fill="#F17C17" />
      </svg>
      <div className={styles.readout}>
        <span className={styles.value}>{displayValue}</span>
        <span className={styles.unit}>{labelUnit}</span>
      </div>
    </div>
  );
}

// ─────────────────────────── digital (минимализм) ─────────────────────────

function DigitalHero({
  displayValue,
  isTopMode,
  topKmh,
  labelUnit,
  labelTopPrefix,
}: {
  displayValue: number;
  isTopMode: boolean;
  topKmh: number;
  labelUnit: string;
  labelTopPrefix: string;
}) {
  return (
    <div className={styles.wrap} data-variant="digital">
      <div className={styles.digitalLabel}>
        {isTopMode ? labelTopPrefix : labelUnit}
      </div>
      <div className={styles.digitalBig}>{displayValue}</div>
      <div className={styles.digitalUnit}>{labelUnit}</div>
      {!isTopMode && (
        <div className={styles.digitalTop}>
          <span className={styles.digitalTopPrefix}>{labelTopPrefix}</span>
          <span className={styles.digitalTopValue}>{topKmh}</span>
          <span className={styles.digitalTopUnit}>{labelUnit.toLowerCase()}</span>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────── radial (полный круг) ─────────────────────────

function RadialHero({
  displayValue,
  isTopMode,
  topKmh,
  ratio,
  labelUnit,
  labelTopPrefix,
}: {
  displayValue: number;
  isTopMode: boolean;
  topKmh: number;
  ratio: number;
  labelUnit: string;
  labelTopPrefix: string;
}) {
  const gradId = useId();
  const SIZE = 480;
  const CX = SIZE / 2;
  const CY = SIZE / 2;
  const R = 200;
  const STROKE = 30;
  const circumference = 2 * Math.PI * R;
  const dash = circumference * ratio;
  const gap = circumference - dash;

  // Ticks вокруг кольца — 12 штук по кругу
  const ticks = useMemo(() => {
    return Array.from({ length: 12 }, (_, i) => {
      const angle = 90 - (i / 12) * 360; // 90 = верх
      const rad = (Math.PI * angle) / 180;
      const outer = { x: CX + (R + 26) * Math.cos(rad), y: CY - (R + 26) * Math.sin(rad) };
      const inner = { x: CX + (R + 12) * Math.cos(rad), y: CY - (R + 12) * Math.sin(rad) };
      return { outer, inner, major: i % 3 === 0 };
    });
  }, []);

  return (
    <div className={styles.wrap} data-variant="radial">
      <svg
        className={styles.radialSvg}
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#3ddc84" />
            <stop offset="0.55" stopColor="#f5c518" />
            <stop offset="1" stopColor="#ff3b30" />
          </linearGradient>
        </defs>
        {/* Tick-разметка вокруг */}
        {ticks.map((tk, i) => (
          <line
            key={i}
            x1={tk.inner.x}
            y1={tk.inner.y}
            x2={tk.outer.x}
            y2={tk.outer.y}
            stroke="rgba(255,255,255,0.55)"
            strokeWidth={tk.major ? 4 : 2}
            strokeLinecap="round"
          />
        ))}
        {/* Фон кольца */}
        <circle
          cx={CX}
          cy={CY}
          r={R}
          fill="none"
          stroke="rgba(255,255,255,0.12)"
          strokeWidth={STROKE}
        />
        {/* Прогресс */}
        {ratio > 0 && (
          <circle
            cx={CX}
            cy={CY}
            r={R}
            fill="none"
            stroke={`url(#${gradId})`}
            strokeWidth={STROKE}
            strokeLinecap="round"
            strokeDasharray={`${dash} ${gap}`}
            transform={`rotate(-90 ${CX} ${CY})`}
          />
        )}
        {/* Центральный диск */}
        <circle cx={CX} cy={CY} r={R - STROKE / 2 - 8} fill="rgba(0,0,0,0.42)" />
      </svg>
      <div className={styles.radialCenter}>
        <div className={styles.radialLabel}>
          {isTopMode ? labelTopPrefix : labelUnit}
        </div>
        <div className={styles.radialValue}>{displayValue}</div>
        <div className={styles.radialUnit}>{labelUnit}</div>
        {!isTopMode && (
          <div className={styles.radialTop}>
            <span className={styles.radialTopPrefix}>{labelTopPrefix}</span>
            <span className={styles.radialTopValue}>{topKmh}</span>
          </div>
        )}
      </div>
    </div>
  );
}
