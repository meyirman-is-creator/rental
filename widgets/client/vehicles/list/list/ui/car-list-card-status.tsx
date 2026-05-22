"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { carStatusBucket } from "@/entities/client/vehicle";
import styles from "./car-list.module.scss";

export function CarListCardStatus({ status }: { status: string }) {
  const t = useTranslations("clientList.card");
  const bucket = carStatusBucket(status);
  const isFree = bucket === "free";

  let label: string;
  if (bucket === "free") label = t("free");
  else if (bucket === "rented") label = t("rented");
  else label = t("occupied");

  return (
    <span
      className={`${styles.statusBadge} ${isFree ? styles.statusFree : styles.statusBusy}`}
    >
      {label}
    </span>
  );
}
