"use client";

import { Check, Loader2, XCircle } from "lucide-react";
import type { ClientCommandStatus } from "../model/command-status-context";
import styles from "./command-overlay.module.scss";

interface Props {
  status: ClientCommandStatus;
  commandLabel: string;
  errorMessage: string | null;
  onDismiss: () => void;
}

// Полноэкранный overlay клиента. Копия по форме, но не по коду с
// mechanic-версии: клиентский tone («Открываем двери» → present-continuous,
// «Не получилось» вместо «Не удалось отправить»), клиентский brand-акцент.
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
            <p className={styles.title}>Отправляем команду</p>
            <p className={styles.subtitle}>{commandLabel}</p>
          </>
        ) : status === "sent" ? (
          <>
            <span className={styles.iconOk} aria-hidden>
              <Check size={44} strokeWidth={2.8} />
            </span>
            <p className={styles.title}>Готово</p>
            <p className={styles.subtitle}>{commandLabel}</p>
          </>
        ) : (
          <>
            <span className={styles.iconFail} aria-hidden>
              <XCircle size={44} strokeWidth={2.4} />
            </span>
            <p className={styles.title}>Не получилось</p>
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
