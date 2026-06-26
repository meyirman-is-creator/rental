"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Clock3, AlertCircle, Wallet } from "lucide-react";
import { useTranslations } from "next-intl";
import styles from "./car-info-header.module.scss";

interface Props {
  name: string;
  plateNumber: string | null;
  status: "RESERVED" | "IN_USE" | "COMPLETED" | "CANCELLED";
  fuelLevel?: number | null;
  openPrice?: number | null;
  waitingStartedAt?: string | null;
  waitingPricePerMinute?: number;
  walletBalance?: number | null;
}

const FREE_WAITING_MINUTES = 15;
const DEFAULT_PAID_RATE = 100;
const TOPUP_BUFFER_MINUTES = 3;

export function CarInfoHeader({
  name,
  plateNumber,
  status,
  fuelLevel,
  openPrice,
  waitingStartedAt,
  waitingPricePerMinute = DEFAULT_PAID_RATE,
  walletBalance,
}: Props) {
  const t = useTranslations("clientRentOverview");

  const fuelText =
    typeof fuelLevel === "number" && fuelLevel >= 0
      ? `${Math.round(fuelLevel)}%`
      : null;

  return (
    <header className={styles.header}>
      <div className={styles.topRow}>
        <h2 className={styles.name}>{name || "—"}</h2>
        {plateNumber ? (
          <span className={styles.plate}>{plateNumber}</span>
        ) : null}
      </div>

      <span className={`${styles.chip} ${chipClassFor(status, styles)}`}>
        {t(`status.${status}`)}
      </span>

      {(fuelText || (openPrice ?? 0) > 0) && (
        <div className={styles.meta}>
          {fuelText ? (
            <span className={styles.metaItem}>
              <span className={styles.metaLabel}>{t("fuel")}:</span>
              <span className={styles.metaValue}>{fuelText}</span>
            </span>
          ) : null}
          {(openPrice ?? 0) > 0 ? (
            <span className={styles.metaItem}>
              <span className={styles.metaLabel}>{t("openPrice")}:</span>
              <span className={styles.metaValue}>{openPrice} ₸</span>
            </span>
          ) : null}
        </div>
      )}

      {status === "RESERVED" ? (
        <WaitingTimer
          startedAt={waitingStartedAt ?? null}
          ratePerMinute={waitingPricePerMinute}
          walletBalance={walletBalance ?? null}
        />
      ) : null}
    </header>
  );
}

function WaitingTimer({
  startedAt,
  ratePerMinute,
  walletBalance,
}: {
  startedAt: string | null;
  ratePerMinute: number;
  walletBalance: number | null;
}) {
  const t = useTranslations("clientRentOverview");
  const [, setTick] = useState(0);
  const [fallbackStart] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setTick((x) => x + 1), 1000);
    return () => clearInterval(id);
  }, []);

  const parsed = startedAt ? new Date(startedAt).getTime() : NaN;
  const startedMs = Number.isFinite(parsed) ? parsed : fallbackStart;
  const nowMs = Date.now();
  const elapsedSeconds = Math.max(0, Math.floor((nowMs - startedMs) / 1000));
  const freeWindowSeconds = FREE_WAITING_MINUTES * 60;
  const isFree = elapsedSeconds < freeWindowSeconds;

  if (isFree) {
    const remaining = freeWindowSeconds - elapsedSeconds;
    return (
      <div className={`${styles.waiting} ${styles.waitingFree}`}>
        <span className={styles.waitingIcon} aria-hidden>
          <Clock3 size={16} />
        </span>
        <div className={styles.waitingText}>
          <span className={styles.waitingTitle}>{t("waiting.freeTitle")}</span>
          <span className={styles.waitingSub}>{t("waiting.freeHint")}</span>
        </div>
        <span className={styles.waitingValue}>{formatMmSs(remaining)}</span>
      </div>
    );
  }

  const overdueSeconds = elapsedSeconds - freeWindowSeconds;
  const overdueMinutes = Math.floor(overdueSeconds / 60);
  const accruedFee = overdueMinutes * ratePerMinute;
  const balance = walletBalance ?? 0;
  const netBalance = balance - accruedFee;
  const inDebt = netBalance < 0;
  const topupAmount = inDebt
    ? Math.abs(netBalance) + TOPUP_BUFFER_MINUTES * ratePerMinute
    : 0;

  return (
    <div className={`${styles.waiting} ${styles.waitingPaid}`}>
      <div className={styles.waitingRow}>
        <span className={styles.waitingIcon} aria-hidden>
          <AlertCircle size={16} />
        </span>
        <div className={styles.waitingText}>
          <span className={styles.waitingTitle}>{t("waiting.paidTitle")}</span>
          <span className={styles.waitingSub}>
            {t("waiting.paidHint", { rate: String(ratePerMinute) })}
          </span>
        </div>
        <span className={styles.waitingValueGroup}>
          <span className={styles.waitingTimer}>
            {formatMmSs(overdueSeconds)}
          </span>
          <span className={styles.waitingValueSmall}>+{accruedFee} ₸</span>
        </span>
      </div>

      {walletBalance !== null ? (
        <div className={styles.waitingFooter}>
          <span className={styles.waitingBalance}>
            <Wallet size={14} aria-hidden />
            <span>{t("waiting.balance")}:</span>
            <strong
              className={
                inDebt ? styles.waitingBalanceNeg : styles.waitingBalancePos
              }
            >
              {netBalance} ₸
            </strong>
          </span>
          {inDebt ? (
            <Link href="/client/wallet" className={styles.waitingTopup}>
              {t("waiting.topup", { amount: String(topupAmount) })}
            </Link>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

function formatMmSs(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function chipClassFor(
  status: Props["status"],
  s: Record<string, string>,
): string {
  switch (status) {
    case "RESERVED":
      return s.chipReserved;
    case "IN_USE":
      return s.chipInUse;
    case "COMPLETED":
      return s.chipCompleted;
    case "CANCELLED":
      return s.chipCancelled;
    default:
      return "";
  }
}
