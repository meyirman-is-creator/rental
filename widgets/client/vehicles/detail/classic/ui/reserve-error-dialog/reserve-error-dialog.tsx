"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { AlertTriangle, Wallet } from "lucide-react";
import { formatPrice } from "@/shared/lib/utils";
import type { ReserveError } from "@/features/client/vehicles/detail/classic/book";
import styles from "./reserve-error-dialog.module.scss";

interface Props {
  error: ReserveError | null;
  onClose: () => void;
}

// Модал ошибки бронирования. Под клиентский domain — портал в body
// (не зажмётся внутри bottom-sheet'а), темы через CSS-переменные
// `globals.css`, основной CTA через `var(--accent)`.
//
// Поддерживаемые сценарии (из бэка):
//  - insufficient_balance → показываем «нужно ещё N ₸» + кнопка
//    «Пополнить кошелёк» (deep-link на /client/wallet);
//  - car_not_available    → «машину уже забронировали»;
//  - car_belongs_to_owner → «машина закреплена за владельцем»;
//  - car_not_found        → «машина больше не доступна»;
//  - unknown              → общий fallback.
export function ReserveErrorDialog({ error, onClose }: Props) {
  const t = useTranslations("clientMap.reserveError");
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!error) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [error, onClose]);

  if (!error || !mounted || typeof document === "undefined") return null;

  const isInsufficient = error.reason === "insufficient_balance";
  const shortfall =
    isInsufficient && typeof error.required === "number" && typeof error.available === "number"
      ? Math.max(0, error.required - error.available)
      : null;

  return createPortal(
    <div className={styles.backdrop} onClick={onClose} role="presentation">
      <div
        className={styles.dialog}
        onClick={(e) => e.stopPropagation()}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="reserve-error-title"
      >
        <span className={styles.iconWrap} aria-hidden>
          {isInsufficient ? (
            <Wallet size={26} strokeWidth={2} />
          ) : (
            <AlertTriangle size={26} strokeWidth={2} />
          )}
        </span>

        <h2 id="reserve-error-title" className={styles.title}>
          {t(`${error.reason}.title`)}
        </h2>
        <p className={styles.desc}>{t(`${error.reason}.description`)}</p>

        {isInsufficient && shortfall !== null ? (
          <dl className={styles.balanceCard}>
            <div className={styles.balanceRow}>
              <dt>{t("required")}</dt>
              <dd>{formatPrice(error.required ?? 0)}</dd>
            </div>
            <div className={styles.balanceRow}>
              <dt>{t("available")}</dt>
              <dd>{formatPrice(error.available ?? 0)}</dd>
            </div>
            <div className={`${styles.balanceRow} ${styles.balanceShortfall}`}>
              <dt>{t("shortfall")}</dt>
              <dd>{formatPrice(shortfall)}</dd>
            </div>
          </dl>
        ) : null}

        <div className={styles.actions}>
          <button
            type="button"
            className={styles.secondary}
            onClick={onClose}
          >
            {t("close")}
          </button>
          {isInsufficient ? (
            <Link
              href="/client/wallet"
              className={styles.primary}
              onClick={onClose}
            >
              {t("topup")}
            </Link>
          ) : null}
        </div>
      </div>
    </div>,
    document.body,
  );
}
