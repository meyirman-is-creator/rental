"use client";

import React from "react";
import { useTranslations } from "next-intl";
import type { Car } from "@/entities/client/vehicle";
import { useBookOnMap } from "../model/use-book-on-map";
import styles from "./book-on-map-button.module.scss";

interface Props {
  car: Car;
  variant?: "primary" | "outline";
}

export function BookOnMapButton({ car, variant = "primary" }: Props) {
  const t = useTranslations("clientList.card");
  const book = useBookOnMap();
  return (
    <button
      type="button"
      className={`${styles.btn} ${variant === "outline" ? styles.btnOutline : styles.btnPrimary}`}
      onClick={(e) => {
        e.stopPropagation();
        book(car);
      }}
    >
      {t("book")}
    </button>
  );
}
