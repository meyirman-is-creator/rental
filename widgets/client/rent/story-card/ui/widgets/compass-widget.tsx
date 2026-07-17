import React, { useId } from "react";
import type { CompassSettings } from "@/entities/client/rent/story-card";
import styles from "./compass-widget.module.scss";

// Компас — три независимых слоя, вращение distributed так:
//   • слой 1 (карта):       transform: rotate(-heading)  — карта под юзера
//   • слой 2 (кольцо букв): transform: rotate(-heading)  — буквы едут по кругу
//     каждая буква внутри: transform: rotate(heading)    — но остаётся вертикальной
//   • слой 3 (стрелка):     без трансформов              — всегда вверх (вперёд)
//
// Стрелка неподвижна, вращается всё остальное. settings задают внешний вид
// (форму стрелки, цвета, показывать ли буквы) и приходят из bottom-sheet.
// Все поля settings опциональны — виджет знает свои дефолты.

export interface CompassWidgetProps {
  /** data-URL с картой (см. useCompassImage / CompassEditorSheet). */
  dataUrl: string;
  /** Курс в градусах, 0 = север. Fallback 0 — рисуем севером вверх. */
  heading: number;
  /** Кастомизация из bottom-sheet. Не задано → дефолтный вид. */
  settings?: CompassSettings;
}

const DEFAULT_ARROW_COLOR = "#F17C17";
const DEFAULT_RING_COLOR = "rgba(255, 255, 255, 0.18)";
const DEFAULT_RING_WIDTH = 3;

const LETTERS: Array<{ ch: "N" | "E" | "S" | "W"; style: React.CSSProperties }> = [
  { ch: "N", style: { top: 0, left: "50%", transform: "translate(-50%, 0)" } },
  { ch: "E", style: { top: "50%", right: 0, transform: "translate(0, -50%)" } },
  { ch: "S", style: { bottom: 0, left: "50%", transform: "translate(-50%, 0)" } },
  { ch: "W", style: { top: "50%", left: 0, transform: "translate(0, -50%)" } },
];

export function CompassWidget({ dataUrl, heading, settings }: CompassWidgetProps) {
  const rotateOut = `rotate(${-heading}deg)`;
  const rotateIn = `rotate(${heading}deg)`;
  const gradientId = useId();

  const arrowShape = settings?.arrowShape ?? "needle";
  const arrowColor = settings?.arrowColor ?? DEFAULT_ARROW_COLOR;
  const ringColor = settings?.ringColor ?? DEFAULT_RING_COLOR;
  const ringWidth = settings?.ringWidth ?? DEFAULT_RING_WIDTH;
  const showLetters = settings?.showLetters ?? true;

  return (
    <div className={styles.wrap}>
      <div
        className={styles.disc}
        style={{ borderColor: ringColor, borderWidth: `${ringWidth}px` }}
      >
        {/* Слой 1: карта. Без данных (нет гео/mapbox) карта пропускается,
            остаётся тёмный фон диска — компас всё равно виден. */}
        {dataUrl && (
          <div className={styles.map} style={{ transform: rotateOut }}>
            {/* Blob/data-URL без Image Optimization — используем <img>. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={dataUrl}
              alt=""
              aria-hidden
              draggable={false}
              className={styles.mapImg}
            />
          </div>
        )}

        {/* Слой 2: кольцо букв (опционально). Ring вращается с картой,
            буквы контр-вращаются и остаются вертикальными. */}
        {showLetters && (
          <div className={styles.ring} style={{ transform: rotateOut }}>
            {LETTERS.map((l) => (
              <span key={l.ch} className={styles.letterSlot} style={l.style}>
                <span
                  className={styles.letter}
                  style={{ transform: rotateIn }}
                >
                  {l.ch}
                </span>
              </span>
            ))}
          </div>
        )}

        {/* Слой 3: стрелка. Никаких трансформов — всегда вверх. Форма и
            цвет — из settings. viewBox единый (24×40), чтобы .arrow scss
            позиционировал одинаково для всех вариантов. */}
        <svg
          className={styles.arrow}
          viewBox="0 0 24 40"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden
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
