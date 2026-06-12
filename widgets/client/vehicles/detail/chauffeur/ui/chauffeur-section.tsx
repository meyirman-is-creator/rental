"use client";

import React from "react";
import { useTranslations, useLocale } from "next-intl";
import type { Car } from "@/entities/client/vehicle";
import { formatPrice } from "@/shared/lib/utils";
import { useOrderChauffeur } from "@/features/client/vehicles/detail/chauffeur/order";
import type { DetailLayout } from "../../model/detail.types";
import { useChauffeurBill } from "../model/use-chauffeur-bill";
import { useChauffeurCalc } from "../model/use-chauffeur-calc";
import { ChauffeurContent } from "./chauffeur-content/chauffeur-content";
import { ChauffeurBillToggle } from "./chauffeur-bill-toggle/chauffeur-bill-toggle";
import { ChauffeurTimeSelector } from "./chauffeur-time-selector/chauffeur-time-selector";
import { ChauffeurBodyguard } from "./chauffeur-bodyguard/chauffeur-bodyguard";
import {
  ChauffeurPricingCards,
  type ChauffeurPricingRow,
} from "./chauffeur-pricing-cards/chauffeur-pricing-cards";
import { ChauffeurIncluded } from "./chauffeur-included/chauffeur-included";
import { ChauffeurHint } from "./chauffeur-hint/chauffeur-hint";
import { ChauffeurCta } from "./chauffeur-cta/chauffeur-cta";
import styles from "./chauffeur-section.module.scss";

type Props = {
  car: Car;
  layout: DetailLayout;
  expanded?: boolean;
};

function pluralHoursRu(n: number): string {
  if (n === 1) return "Час";
  if (n >= 2 && n <= 4) return "Часа";
  return "Часов";
}

function bodyguardNounRu(count: number): string {
  const n = Math.abs(Math.trunc(count));
  if (n === 1) return "телохранителя";
  const mod100 = n % 100;
  const mod10 = n % 10;
  if (mod100 >= 11 && mod100 <= 14) return "телохранителей";
  if (mod10 === 1) return "телохранитель";
  if (mod10 >= 2 && mod10 <= 4) return "телохранителя";
  return "телохранителей";
}

export function ChauffeurSection({ car, layout, expanded = true }: Props) {
  const t = useTranslations("clientMap.chauffeur");
  const locale = useLocale();
  const bill = useChauffeurBill(car);
  const pricing = useChauffeurCalc({
    car,
    billKind: bill.billKind,
    units: bill.units,
    bodyguardOn: bill.bodyguardOn,
    bodyguardCount: bill.bodyguardCount,
  });
  const order = useOrderChauffeur(car);

  if (!pricing) {
    return (
      <div className={styles.section}>
        <div className={styles.empty}>{t("notAvailable")}</div>
      </div>
    );
  }

  const fmt = (n: number) =>
    pricing.currency === "KZT"
      ? formatPrice(n)
      : `${n.toLocaleString("ru-KZ")} ${pricing.currency}`;

  if (!pricing.showHourlyTab && !pricing.show12Tab) {
    return (
      <>
        {expanded && (
          <div className={styles.section}>
            <ChauffeurHint text={pricing.ch.chauffeur_detail_hint_text ?? t("calcIntro")} />
            <ChauffeurIncluded />
          </div>
        )}
        <ChauffeurCta
          total={0}
          managerPhone={pricing.ch.chauffeur_manager_phone}
          onOrder={order}
          layout={layout}
        />
      </>
    );
  }

  const rows: ChauffeurPricingRow[] = [];
  if (pricing.mainWithDriver > 0) {
    rows.push({
      label: t("lineWithDriver"),
      amount: fmt(pricing.mainWithDriver),
    });
  }
  if (bill.bodyguardOn && pricing.bodyguardPart > 0) {
    const hoursWord =
      pricing.effectiveKind === "hourly" ? pluralHoursRu(bill.units) : "×12 ч";
    const bgLabel =
      locale === "ru"
        ? pricing.effectiveKind === "hourly"
          ? `Услуга ${bill.bodyguardCount} ${bodyguardNounRu(bill.bodyguardCount)} за ${bill.units} ${hoursWord}`
          : `Услуга ${bill.bodyguardCount} ${bodyguardNounRu(bill.bodyguardCount)} за ${bill.units}×12 ч`
        : t(
            pricing.effectiveKind === "hourly"
              ? "calcRowBodyguardHourly"
              : "calcRowBodyguard12h",
            { hours: bill.units, count: bill.bodyguardCount }
          );
    rows.push({ label: bgLabel, amount: fmt(pricing.bodyguardLineTotal) });
  }
  rows.push({
    label: t("totalLabel"),
    amount: fmt(pricing.chauffeurTotal),
    total: true,
  });

  return (
    <>
      <div className={styles.section}>
        {pricing.showHourlyTab && pricing.show12Tab && (
          <ChauffeurBillToggle
            value={bill.billKind}
            onChange={bill.setBillKind}
            hourlyPrice={fmt(pricing.tabHourlyCombined)}
            twelveHPrice={fmt(pricing.tab12Combined)}
          />
        )}

        {expanded && (
          <>
            <ChauffeurContent>
              <ChauffeurTimeSelector
                kind={pricing.effectiveKind}
                units={bill.units}
                min={pricing.minUnits}
                max={pricing.maxUnits}
                onChange={bill.setUnits}
              />

              {pricing.showBodyguardOption && (
                <ChauffeurBodyguard
                  enabled={bill.bodyguardOn}
                  onToggle={bill.setBodyguardOn}
                  count={bill.bodyguardCount}
                  min={pricing.bgCountMin}
                  max={pricing.bgCountMax}
                  onCountChange={bill.setBodyguardCount}
                />
              )}

              <ChauffeurPricingCards rows={rows} />
            </ChauffeurContent>

            <ChauffeurIncluded />

            {pricing.ch.chauffeur_detail_hint_text && (
              <ChauffeurHint text={pricing.ch.chauffeur_detail_hint_text} />
            )}
          </>
        )}
      </div>

      <ChauffeurCta
        total={pricing.chauffeurTotal}
        managerPhone={pricing.ch.chauffeur_manager_phone}
        onOrder={order}
        layout={layout}
      />
    </>
  );
}
