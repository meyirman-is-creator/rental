"use client";

import { useState } from "react";
import { LuFileText, LuMapPin } from "react-icons/lu";
import { useTranslations } from "next-intl";
import type { InspectionRoute } from "@/entities/mechanic/inspection/control";
import { ContractViewer } from "@/features/mechanic/inspection/flow/sign/ui/contract-viewer";
import type {
  ContractCarData,
  ContractRenterData,
} from "@/features/mechanic/inspection/flow/sign/lib";
import styles from "./route-sheet.module.scss";

interface Props {
  data: InspectionRoute | null;
  /** Время начала осмотра (acceptedAt / startedAt). Используется для
   *  расчёта «времени в пути» fallback'ом. */
  startedAt: string | null;
  /** Карточка машины из /overview — нужна для пре-филла шаблона акта. */
  car: ContractCarData | null;
  /** Last renter из /overview — для подписи/реквизитов в акте. */
  renter: ContractRenterData | null;
  /** SID осмотра — для `${rental_id}` в акте. */
  rentalId: string;
}

// Путевой лист активного осмотра. Бэк отдаёт окно [start, now()] для
// IN_USE — поэтому количество точек, дистанция и время в пути растут
// прямо во время осмотра.
//
// Под метриками — кнопка «Открыть акт приёма-передачи»: она открывает
// тот же ContractViewer, что и шаг подписи во /flow (тип
// `appendix_7_1`). Это даёт механику быстрый доступ к акту с пульта,
// не уходя в визард.
export function InspectionRouteSheet({
  data,
  startedAt,
  car,
  renter,
  rentalId,
}: Props) {
  const t = useTranslations("mechanicInspectionControl.route");
  const [viewerOpen, setViewerOpen] = useState(false);

  const live = Boolean(data && data.available && data.summary.totalPoints > 0);
  const distance = calcDistanceKm(data);
  const duration = calcDurationMinutes(data, startedAt);
  const durationLabel = duration != null ? formatDuration(duration, t) : "—";

  return (
    <section className={styles.card} aria-label={t("title")}>
      <header className={styles.head}>
        <div className={styles.titleRow}>
          <span className={styles.iconWrap}>
            <LuMapPin size={16} aria-hidden />
          </span>
          <div>
            <p className={styles.subtitle}>{t("subtitle")}</p>
            <h3 className={styles.title}>{t("title")}</h3>
          </div>
        </div>
        <span
          className={`${styles.pill} ${live ? styles.pillLive : styles.pillEmpty}`}
        >
          {live ? t("statusLive") : t("statusEmpty")}
        </span>
      </header>

      {live ? (
        <>
          <div className={styles.grid}>
            <Tile
              label={t("metrics.points")}
              value={String(data?.summary.totalPoints ?? 0)}
              unit={t("metrics.pointsUnit")}
            />
            <Tile
              label={t("metrics.distance")}
              value={distance != null ? distance.toFixed(1) : "—"}
              unit={t("metrics.km")}
            />
            <Tile
              label={t("metrics.elapsed")}
              value={durationLabel}
            />
            <Tile
              label={t("metrics.days")}
              value={String(data?.summary.daysCount ?? 0)}
            />
          </div>

          {data?.summary.fuelStart || data?.summary.fuelEnd ? (
            <div className={styles.fuelRow}>
              <span>{t("metrics.fuel")}:</span>
              <span className={styles.fuelChip}>
                {data.summary.fuelStart ?? "—"}
              </span>
              <span className={styles.arrow}>→</span>
              <span className={styles.fuelChip}>
                {data.summary.fuelEnd ?? "—"}
              </span>
            </div>
          ) : null}
        </>
      ) : null}

      <button
        type="button"
        className={styles.openAct}
        onClick={() => setViewerOpen(true)}
      >
        <LuFileText size={18} aria-hidden />
        <span>{t("openAct")}</span>
      </button>

      <ContractViewer
        open={viewerOpen}
        contractType="appendix_7_1"
        title={t("actTitle")}
        onClose={() => setViewerOpen(false)}
        car={car}
        renter={renter}
        rentalId={rentalId}
      />
    </section>
  );
}

function Tile({
  label,
  value,
  unit,
}: {
  label: string;
  value: string;
  unit?: string;
}) {
  return (
    <div className={styles.tile}>
      <span className={styles.tileLabel}>{label}</span>
      <span className={styles.tileValue}>
        {value}
        {unit ? <span className={styles.tileUnit}>{unit}</span> : null}
      </span>
    </div>
  );
}

// Прямой расчёт по точкам трека: суммируем расстояние между соседними
// координатами по формуле гаверсинусов. Бэк отдаёт `total_points`, но
// не отдаёт дистанцию — считаем на фронте, чтобы не дёргать отдельный
// эндпоинт.
function calcDistanceKm(route: InspectionRoute | null): number | null {
  if (!route || !route.available) return null;
  let total = 0;
  for (const day of route.days) {
    const coords = day.coordinates;
    for (let i = 1; i < coords.length; i++) {
      total += haversineKm(coords[i - 1], coords[i]);
    }
  }
  return total > 0 ? total : null;
}

function haversineKm(
  a: { lat: number; lon: number },
  b: { lat: number; lon: number },
): number {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLon = ((b.lon - a.lon) * Math.PI) / 180;
  const aa =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((a.lat * Math.PI) / 180) *
      Math.cos((b.lat * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(aa)));
}

function calcDurationMinutes(
  route: InspectionRoute | null,
  startedAt: string | null,
): number | null {
  // Если бэк отдал точки — берём диапазон по timestamps. Иначе fallback
  // на acceptedAt + now.
  if (route && route.available) {
    const ts = route.days
      .flatMap((d) => d.coordinates.map((c) => c.timestamp))
      .filter((t) => t > 0)
      .sort((a, b) => a - b);
    if (ts.length >= 2) {
      const diffMs = (ts[ts.length - 1] - ts[0]) * 1000;
      return Math.max(0, Math.round(diffMs / 60000));
    }
  }
  if (startedAt) {
    const startMs = new Date(startedAt).getTime();
    if (Number.isFinite(startMs)) {
      return Math.max(0, Math.round((Date.now() - startMs) / 60000));
    }
  }
  return null;
}

function formatDuration(
  minutes: number,
  t: (key: string, values?: Record<string, string | number>) => string,
): string {
  if (minutes < 60) return t("metrics.minutes", { value: minutes });
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0
    ? t("metrics.hours", { value: h })
    : t("metrics.hoursMinutes", { hours: h, minutes: m });
}
