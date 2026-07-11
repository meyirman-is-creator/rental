"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { cn, formatPrice } from "@/shared/lib/utils";
import { useAppSelector } from "@/shared/lib/hooks";
import { selectUser } from "@/entities/auth/session";
import { ConfirmDialog } from "@/widgets/client/rent/overview";
import type { DetailLayout } from "../../../model/detail.types";
import type { ClassicTariff } from "../../model/classic.types";
import styles from "./classic-cta.module.scss";

type Props = {
  total: number;
  onBook: (opts: { hours: number; days: number }) => void;
  layout: DetailLayout;
  loading?: boolean;
  /** Выбранный тариф — показываем в диалоге акцентным бейджем. */
  tariff: ClassicTariff;
  /** Количество часов (актуально для tariff="hour"). */
  hours: number;
  /** Количество дней (актуально для tariff="day"). */
  days: number;
  /** У пользователя уже есть активная аренда — блокируем «Забронировать»,
   *  вторую бронь клиент не может открыть. */
  hasActiveRental?: boolean;
};

export function ClassicCta({
  total,
  onBook,
  layout,
  loading,
  tariff,
  hours,
  days,
  hasActiveRental = false,
}: Props) {
  const t = useTranslations("clientMap");
  const viewer = useAppSelector(selectUser);
  // Аренда без водителя доступна только пользователям с ролью `user`
  // (полностью одобрены). Остальным (client / REJECTFIRST / mechanic / ...)
  // предлагаем аренду с водителем — chauffeur-CTA остаётся активным.
  const canBookWithoutChauffeur =
    (viewer?.role ?? "").toLowerCase() === "user";
  const [dialogOpen, setDialogOpen] = useState(false);
  const fixed = layout === "sheet";

  const tariffLabel = (() => {
    switch (tariff) {
      case "minute":
        return t("bookDialog.tariff.minute");
      case "hour":
        return t("bookDialog.tariff.hour", { count: hours });
      case "day":
        return t("bookDialog.tariff.day", { count: days });
    }
  })();

  // Перед POST /reserve показываем правила ожидания и штрафа за отмену —
  // это критичный факт для юзера (2 000 ₸ за отмену подтверждённой брони).
  // Тариф в шапке — акцентным цветом, чтобы юзер видел, что подтверждает.
  const handleClick = () => {
    if (loading) return;
    setDialogOpen(true);
  };

  const handleConfirm = () => {
    setDialogOpen(false);
    onBook({ hours, days });
  };

  const dialogDescription = (
    <>
      <span className={styles.tariffBadge}>{tariffLabel}</span>
      <span className={styles.rules}>{t("bookDialog.desc")}</span>
    </>
  );

  const disabled = loading || hasActiveRental || !canBookWithoutChauffeur;
  const buttonLabel = canBookWithoutChauffeur
    ? t("book", { price: formatPrice(total) })
    : t("bookOnlyForUsers");

  return (
    <>
      <div className={cn(styles.wrap, fixed && styles.wrapSheetFixed)}>
        <button
          type="button"
          className={styles.button}
          onClick={handleClick}
          disabled={disabled}
          aria-disabled={disabled}
          title={
            !canBookWithoutChauffeur ? t("bookOnlyForUsersHint") : undefined
          }
        >
          {buttonLabel}
        </button>
        {!canBookWithoutChauffeur ? (
          <p className={styles.roleHint}>{t("bookOnlyForUsersHint")}</p>
        ) : null}
      </div>

      <ConfirmDialog
        open={dialogOpen}
        title={t("bookDialog.title")}
        description={dialogDescription}
        confirmLabel={t("bookDialog.confirm")}
        cancelLabel={t("bookDialog.cancel")}
        onConfirm={handleConfirm}
        onCancel={() => setDialogOpen(false)}
        busy={loading}
      />
    </>
  );
}
