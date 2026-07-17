import React, { useId } from "react";
import type { CompassSettings } from "@/entities/client/rent/story-card";
import styles from "./compass-preview-overlay.module.scss";

// Превью навигатора поверх живой mapbox-карты в CompassEditorSheet.
// Повторяет слои CompassWidget (кольцо, буквы, стрелка), но без
// собственной картинки карты — карта видна под ним как реальный
// интерактивный mapbox.
//
// bearing — текущий поворот карты. Когда юзер крутит карту двумя
// пальцами / слайдером, север визуально уходит с верха; чтобы N/E/S/W
// продолжали показывать реальные стороны света, вращаем всё кольцо на
// -bearing и контр-вращаем каждую букву на +bearing (буквы остаются
// вертикальными). Тот же приём, что в CompassWidget с heading.
//
// Дублирует немного кода из CompassWidget (SVG стрелки), но объединять
// сейчас нецелесообразно: у виджета своя маска+фон, у превью — прозрачно,
// чтобы карта под ним виднелась целиком.

interface Props {
  settings: CompassSettings;
  /** Текущий bearing карты в градусах. Fallback 0 (север вверху). */
  bearing?: number;
}

const DEFAULT_ARROW_COLOR = "#F17C17";
const DEFAULT_RING_COLOR = "rgba(255, 255, 255, 0.95)";
const DEFAULT_RING_WIDTH = 3;

const LETTERS: Array<{
  ch: "N" | "E" | "S" | "W";
  style: React.CSSProperties;
}> = [
  { ch: "N", style: { top: 0, left: "50%", transform: "translate(-50%, 0)" } },
  { ch: "E", style: { top: "50%", right: 0, transform: "translate(0, -50%)" } },
  { ch: "S", style: { bottom: 0, left: "50%", transform: "translate(-50%, 0)" } },
  { ch: "W", style: { top: "50%", left: 0, transform: "translate(0, -50%)" } },
];

export function CompassPreviewOverlay({ settings, bearing = 0 }: Props) {
  const gradientId = useId();

  const arrowShape = settings.arrowShape ?? "needle";
  const arrowColor = settings.arrowColor ?? DEFAULT_ARROW_COLOR;
  const ringColor = settings.ringColor ?? DEFAULT_RING_COLOR;
  const ringWidth = settings.ringWidth ?? DEFAULT_RING_WIDTH;
  const showLetters = settings.showLetters ?? true;

  // Кольцо крутим на -bearing (против поворота карты), а каждую букву
  // контр-крутим на +bearing — так буквы остаются вертикальными.
  const ringTransform = `rotate(${-bearing}deg)`;
  const letterCounterTransform = `rotate(${bearing}deg)`;

  return (
    <div className={styles.wrap} aria-hidden>
      <div
        className={styles.disc}
        style={{ borderColor: ringColor, borderWidth: `${ringWidth}px` }}
      >
        {showLetters && (
          <div className={styles.ring} style={{ transform: ringTransform }}>
            {LETTERS.map((l) => (
              <span key={l.ch} className={styles.letterSlot} style={l.style}>
                <span
                  className={styles.letter}
                  style={{ transform: letterCounterTransform }}
                >
                  {l.ch}
                </span>
              </span>
            ))}
          </div>
        )}

        <svg
          className={styles.arrow}
          viewBox="0 0 24 40"
          xmlns="http://www.w3.org/2000/svg"
        >
          {arrowShape === "needle" && (
            <>
              <defs>
                <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor={arrowColor} />
                  <stop offset="1" stopColor={arrowColor} stopOpacity="0.7" />
                </linearGradient>
              </defs>
              <path
                d="M12 2 L20 22 L12 18 L4 22 Z"
                fill={`url(#${gradientId})`}
                stroke="#fff"
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
              <circle cx="12" cy="20" r="2.4" fill="#fff" />
            </>
          )}
          {arrowShape === "triangle" && (
            <path
              d="M12 2 L20 22 L4 22 Z"
              fill={arrowColor}
              stroke="#fff"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
          )}
          {arrowShape === "dot" && (
            <>
              <circle cx="12" cy="8" r="6" fill={arrowColor} stroke="#fff" strokeWidth="1.6" />
              <circle cx="12" cy="20" r="1.8" fill="rgba(255,255,255,0.6)" />
            </>
          )}
        </svg>
      </div>
    </div>
  );
}
