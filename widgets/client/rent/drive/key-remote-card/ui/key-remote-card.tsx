"use client";

import { Lock, LockOpen } from "lucide-react";
import { useTranslations } from "next-intl";
import type { RentTelemetry } from "@/entities/client/rent/drive";
import { useKeyRemote } from "@/features/client/rent/drive/key-remote/hooks/use-key-remote";
import styles from "./key-remote-card.module.scss";

interface Props {
  rentalId: string;
  telemetry: RentTelemetry | null;
}

// Пульт замков для Drive. Две кнопки: открыть/закрыть. Состояние
// замков отображается из live-телеметрии (с оптимистичным переключением
// при клике). give_key/take_key не отдаём — бэк блокирует.
export function KeyRemoteCard({ rentalId, telemetry }: Props) {
  const t = useTranslations("clientRentDrive");
  const { locked, open, close, pending, error } = useKeyRemote(
    rentalId,
    telemetry,
  );

  return (
    <section className={styles.card}>
      <header className={styles.head}>
        <h2 className={styles.title}>{t("keyRemote.title")}</h2>
        <span className={styles.status}>
          {locked === true
            ? t("keyRemote.statusLocked")
            : locked === false
              ? t("keyRemote.statusUnlocked")
              : t("keyRemote.statusUnknown")}
        </span>
      </header>
      <div className={styles.row}>
        <button
          type="button"
          className={`${styles.btn} ${locked === false ? styles.btnActive : ""}`}
          onClick={open}
          disabled={pending}
        >
          <LockOpen size={20} aria-hidden />
          <span>{t("keyRemote.open")}</span>
        </button>
        <button
          type="button"
          className={`${styles.btn} ${locked === true ? styles.btnActive : ""}`}
          onClick={close}
          disabled={pending}
        >
          <Lock size={20} aria-hidden />
          <span>{t("keyRemote.close")}</span>
        </button>
      </div>
      {error && <p className={styles.err}>{error}</p>}
    </section>
  );
}
