"use client";

import { Check, Loader2, XCircle } from "lucide-react";
import type { MechanicCommandStatus } from "../model/command-status-context";
import styles from "./command-overlay.module.scss";

interface Props {
  status: MechanicCommandStatus;
  commandLabel: string;
  errorMessage: string | null;
  onDismiss: () => void;
}

// Полноэкранный визуальный оверлей отправки команды на машину.
// Живёт только в mechanic-скоупе: копия в `widgets/client/rent/
// shared/command-overlay` — независимая реализация с клиентским
// tone/копи-текстом, шарить нельзя.
export function CommandOverlay({
  status,
  commandLabel,
  errorMessage,
  onDismiss,
}: Props) {
  if (status === "hidden") return null;

  return (
    <div
      className={styles.backdrop}
      role="dialog"
      aria-modal="true"
      aria-live="polite"
    >
      <div className={styles.card}>
        {status === "sending" ? (
          <>
            <Loader2 size={44} strokeWidth={2.4} className={styles.spin} />
            <p className={styles.title}>Отправка команды</p>
            <p className={styles.subtitle}>{commandLabel}</p>
          </>
        ) : status === "sent" ? (
          <>
            <span className={styles.iconOk} aria-hidden>
              <Check size={44} strokeWidth={2.8} />
            </span>
            <p className={styles.title}>Команда отправлена</p>
            <p className={styles.subtitle}>{commandLabel}</p>
          </>
        ) : (
          <>
            <span className={styles.iconFail} aria-hidden>
              <XCircle size={44} strokeWidth={2.4} />
            </span>
            <p className={styles.title}>Не удалось отправить</p>
            <p className={styles.subtitle}>{commandLabel}</p>
            {errorMessage ? (
              <p className={styles.error}>{errorMessage}</p>
            ) : null}
            <button
              type="button"
              className={styles.dismiss}
              onClick={onDismiss}
            >
              Закрыть
            </button>
          </>
        )}
      </div>
    </div>
  );
}
