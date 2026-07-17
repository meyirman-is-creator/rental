import React, { useId, useMemo } from "react";
import { decodePolyline } from "@/entities/client/rent/story-card";
import styles from "./route-widget.module.scss";

// Маршрут: только SVG-линия и пины, без тайлов карты (промпт п.3
// "Мапа"). Полилиния декодится клиентом (decodePolyline), проекция
// линейная по bbox — для типичного треннга <100 км искажение mercator
// на 43°N незаметно. Подписи-пилюли рендерим HTML-слоем поверх SVG,
// чтобы получить нормальную типографику (в SVG text рендер шрифтов
// хуже, особенно в html-to-image снимке).

// Натуральные размеры в px от 1080×1920. Внутренний паддинг оставляет
// место для пинов и подписей.
const W = 820;
const H = 440;
const PAD_X = 48;
const PAD_TOP = 88;
const PAD_BOTTOM = 48;

export interface RouteWidgetProps {
  polyline: string;
  bbox: [number, number, number, number];
  startName: string;
  endName: string;
}

export function RouteWidget({
  polyline,
  bbox,
  startName,
  endName,
}: RouteWidgetProps) {
  const gradId = useId();
  const points = useMemo(() => decodePolyline(polyline), [polyline]);

  // Если polyline пустой / битый — виджет не рендерим (промпт: нет
  // данных → виджет отсутствует, а не показывает прочерк).
  if (points.length < 2) return null;

  const [minLon, minLat, maxLon, maxLat] = bbox;
  const bw = maxLon - minLon || 1;
  const bh = maxLat - minLat || 1;
  const innerW = W - PAD_X * 2;
  const innerH = H - PAD_TOP - PAD_BOTTOM;

  const project = (lon: number, lat: number) => ({
    x: PAD_X + ((lon - minLon) / bw) * innerW,
    // Y инвертирована: pixel y растёт вниз, lat — вверх.
    y: PAD_TOP + innerH - ((lat - minLat) / bh) * innerH,
  });

  const projected = points.map(([lon, lat]) => project(lon, lat));
  const d = projected
    .map((p, i) => (i === 0 ? `M${p.x} ${p.y}` : `L${p.x} ${p.y}`))
    .join(" ");
  const start = projected[0];
  const end = projected[projected.length - 1];

  // Позиция подписи в % от wrap-размеров — inline-стилем.
  const labelX = (x: number) => `${(x / W) * 100}%`;
  const labelY = (y: number) => `${(y / H) * 100}%`;

  return (
    <div className={styles.wrap} style={{ width: W, height: H }}>
      <svg
        width={W}
        height={H}
        viewBox={`0 0 ${W} ${H}`}
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#F17C17" />
            <stop offset="1" stopColor="#3ddc84" />
          </linearGradient>
        </defs>

        {/* Тонкая подложка под линией — контраст на любом фото. */}
        <path
          d={d}
          stroke="rgba(0,0,0,0.5)"
          strokeWidth={14}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        <path
          d={d}
          stroke={`url(#${gradId})`}
          strokeWidth={8}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />

        {/* Пины — концентрические круги, чтобы был контур на любой карте. */}
        <circle cx={start.x} cy={start.y} r={16} fill="#0a0a0a" opacity="0.6" />
        <circle cx={start.x} cy={start.y} r={12} fill="#F17C17" stroke="#fff" strokeWidth={3} />
        <circle cx={end.x} cy={end.y} r={16} fill="#0a0a0a" opacity="0.6" />
        <circle cx={end.x} cy={end.y} r={12} fill="#3ddc84" stroke="#fff" strokeWidth={3} />
      </svg>

      {/* Подписи-пилюли HTML-слоем. translate центрирует относительно
          пина; вверху для start, снизу для end — иначе перекрывают линию. */}
      <div
        className={styles.pill}
        style={{
          left: labelX(start.x),
          top: labelY(start.y - 44),
          transform: "translate(-50%, -100%)",
        }}
      >
        {startName}
      </div>
      <div
        className={styles.pill}
        style={{
          left: labelX(end.x),
          top: labelY(end.y + 44),
          transform: "translate(-50%, 0)",
        }}
      >
        {endName}
      </div>
    </div>
  );
}
