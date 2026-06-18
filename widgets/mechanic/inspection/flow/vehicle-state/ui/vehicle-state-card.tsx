"use client";

import { Check, Minus, RotateCcw, X } from "lucide-react";
import { useTranslations } from "next-intl";
import type { InspectionTelemetry } from "@/entities/mechanic/inspection/flow";
import { computeChecks, summarize, type VehicleCheck } from "../lib/checks";
import styles from "./vehicle-state-card.module.scss";

export interface VehicleStateCardProps {
  data: InspectionTelemetry | null;
  /** Идёт ли в данный момент manual-refresh запрос (для disable кнопки + spin). */
  pending: boolean;
  /** Хендлер кнопки «Обновить». */
  onRefresh: () => void;
}

// Карточка realtime-состояния машины на complete-step:
// шапка (заголовок + статус-pill + кнопка «Обновить») + список из 7
// проверок. Хук-источник делает polling сам, виджет — чистая
// презентация по последним `data`.
export function VehicleStateCard({
  data,
  pending,
  onRefresh,
}: VehicleStateCardProps) {
  const t = useTranslations("mechanicInspectionFlow.vehicleState");

  const checks = computeChecks(data, (key) => t(key));
  const summary = summarize(data, pending);

  const pillCls = `${styles.pill} ${
    summary.kind === "ok"
      ? styles.pillOk
      : summary.kind === "warn"
        ? styles.pillWarn
        : summary.kind === "loading"
          ? styles.pillLoading
          : styles.pillUnavailable
  }`;

  const pillText =
    summary.kind === "ok"
      ? t("status.ok")
      : summary.kind === "warn"
        ? t("status.warn", { count: summary.badCount })
        : summary.kind === "loading"
          ? t("status.loading")
          : t("status.unavailable");

  return (
    <section className={styles.card} aria-label={t("title")}>
      <header className={styles.head}>
        <div className={styles.headLeft}>
          <h3 className={styles.title}>{t("title")}</h3>
          <span className={pillCls}>{pillText}</span>
        </div>
        <button
          type="button"
          className={styles.refreshBtn}
          onClick={onRefresh}
          disabled={pending}
          aria-busy={pending || undefined}
          aria-label={t("refresh")}
          title={t("refresh")}
        >
          <RotateCcw
            size={16}
            strokeWidth={2.4}
            aria-hidden
            className={pending ? styles.spin : undefined}
          />
        </button>
      </header>

      <ul className={styles.list}>
        {checks.map((c) => (
          <CheckRow key={c.key} check={c} translate={(k) => t(k)} />
        ))}
      </ul>
    </section>
  );
}

// Один ряд: иконка-статус + лейбл (+ деталь при BAD).
function CheckRow({
  check,
  translate,
}: {
  check: VehicleCheck;
  translate: (key: string) => string;
}) {
  const Icon =
    check.status === "ok" ? Check : check.status === "bad" ? X : Minus;
  const iconCls =
    check.status === "ok"
      ? styles.iconOk
      : check.status === "bad"
        ? styles.iconBad
        : styles.iconUnknown;

  const detail =
    check.status === "bad" && check.detailKey
      ? check.values
        ? translate(check.detailKey).replace("{values}", check.values)
        : translate(check.detailKey)
      : null;

  return (
    <li className={styles.row}>
      <span className={`${styles.icon} ${iconCls}`} aria-hidden>
        <Icon size={12} strokeWidth={3} />
      </span>
      <span className={styles.label}>{translate(`rows.${check.key}`)}</span>
      {detail ? <span className={styles.detail}>{detail}</span> : null}
    </li>
  );
}
