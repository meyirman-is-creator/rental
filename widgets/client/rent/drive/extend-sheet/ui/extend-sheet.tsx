"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useExtendRent } from "@/features/client/rent/drive/extend/hooks/use-extend-rent";
import styles from "./extend-sheet.module.scss";

interface Props {
  rentalId: string;
  open: boolean;
  onClose: () => void;
}

const OPTIONS = [1, 2, 3, 5, 7] as const;

// BottomSheet продления суточной аренды. Только для days-тарифа
// (родительский компонент должен это гарантировать).
export function ExtendSheet({ rentalId, open, onClose }: Props) {
  const t = useTranslations("clientRentDrive");
  const { run, pending, error } = useExtendRent(rentalId);
  const [days, setDays] = useState<number>(1);

  if (!open) return null;

  const onConfirm = async () => {
    await run(days);
    onClose();
  };

  return (
    <div className={styles.backdrop} onClick={onClose}>
      <div className={styles.sheet} onClick={(e) => e.stopPropagation()}>
        <header className={styles.header}>
          <h2 className={styles.title}>{t("extend.title")}</h2>
        </header>
        <div className={styles.options}>
          {OPTIONS.map((n) => (
            <button
              key={n}
              type="button"
              className={styles.option}
              aria-pressed={days === n}
              onClick={() => setDays(n)}
            >
              +{n} {t("extend.daysSuffix")}
            </button>
          ))}
        </div>
        {error && <p className={styles.err}>{error}</p>}
        <button
          type="button"
          className={styles.confirm}
          onClick={onConfirm}
          disabled={pending}
        >
          {pending ? t("extend.confirming") : t("extend.confirm")}
        </button>
      </div>
    </div>
  );
}
