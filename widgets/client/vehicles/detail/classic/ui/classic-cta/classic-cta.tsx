"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { cn, formatPrice } from "@/shared/lib/utils";
import type { DetailLayout } from "../../../model/detail.types";
import styles from "./classic-cta.module.scss";

type Props = {
  total: number;
  onBook: () => void;
  layout: DetailLayout;
  loading?: boolean;
};

export function ClassicCta({ total, onBook, layout, loading }: Props) {
  const t = useTranslations("clientMap");
  const fixed = layout === "sheet";
  return (
    <div className={cn(styles.wrap, fixed && styles.wrapSheetFixed)}>
      <button
        type="button"
        className={styles.button}
        onClick={onBook}
        disabled={loading}
      >
        {t("book", { price: formatPrice(total) })}
      </button>
    </div>
  );
}
