"use client";

import { Phone } from "lucide-react";
import { useTranslations } from "next-intl";
import styles from "./call-button.module.scss";

interface Props {
  phoneNumber: string | null | undefined;
  label?: string;
}

export function CallButton({ phoneNumber, label }: Props) {
  const t = useTranslations("mechanicVehiclesFleet.actions");
  if (!phoneNumber) return null;
  const href = `tel:${phoneNumber.replace(/\s+/g, "")}`;
  return (
    <a className={styles.button} href={href} aria-label={label ?? t("call")}>
      <Phone size={14} strokeWidth={2.5} aria-hidden />
      <span>{label ?? phoneNumber}</span>
    </a>
  );
}
