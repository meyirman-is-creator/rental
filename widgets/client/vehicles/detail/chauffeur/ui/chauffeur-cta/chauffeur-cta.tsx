"use client";

import React from "react";
import { MdPhone } from "react-icons/md";
import { useTranslations } from "next-intl";
import { cn, formatPrice } from "@/shared/lib/utils";
import type { DetailLayout } from "../../../model/detail.types";
import styles from "./chauffeur-cta.module.scss";

type Props = {
  total: number;
  managerPhone: string | null;
  onOrder: () => void;
  layout: DetailLayout;
  loading?: boolean;
};

export function ChauffeurCta({ total, managerPhone, onOrder, layout, loading }: Props) {
  const t = useTranslations("clientMap.chauffeur");
  const fixed = layout === "sheet";

  if (managerPhone) {
    return (
      <div className={cn(styles.wrap, fixed && styles.wrapSheetFixed)}>
        <a
          href={`tel:${managerPhone}`}
          className={styles.chauffeurManagerBtn}
          onClick={onOrder}
        >
          <MdPhone size={20} aria-hidden />
          {t("orderManager", { price: formatPrice(total) })}
        </a>
      </div>
    );
  }

  return (
    <div className={cn(styles.wrap, fixed && styles.wrapSheetFixed)}>
      <button
        type="button"
        className={styles.chauffeurManagerBtn}
        onClick={onOrder}
        disabled={loading}
      >
        {t("order", { price: formatPrice(total) })}
      </button>
    </div>
  );
}
