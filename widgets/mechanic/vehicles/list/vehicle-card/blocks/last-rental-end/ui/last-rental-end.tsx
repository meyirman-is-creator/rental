"use client";

import { useLocale, useTranslations } from "next-intl";
import { Clock } from "lucide-react";
import { formatRentalTime } from "@/shared/lib/time";
import styles from "./last-rental-end.module.scss";

interface Props {
  endAt: string | null;
}

export function LastRentalEnd({ endAt }: Props) {
  const t = useTranslations("mechanicVehiclesList.card.lastRental");
  const locale = useLocale();

  const formatted = formatRentalTime(endAt, locale);
  if (!formatted) return null;

  return (
    <div className={styles.root}>
      <Clock size={13} strokeWidth={2.2} aria-hidden className={styles.icon} />
      <span>{t("endedAt", { time: formatted })}</span>
    </div>
  );
}
