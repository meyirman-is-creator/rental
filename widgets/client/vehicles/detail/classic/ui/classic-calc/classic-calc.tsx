"use client";

import React, { useEffect, useState } from "react";
import {
  MdAdd,
  MdRemove,
  MdChevronLeft,
  MdKeyboardArrowDown,
  MdAccessTime,
  MdInfoOutline,
  MdCreditCard,
  MdHelpOutline,
} from "react-icons/md";
import { useLocale, useTranslations } from "next-intl";
import type { Car } from "@/entities/client/vehicle";
import { cn, formatPrice } from "@/shared/lib/utils";
import { launchForteTopup, type PayForteLang } from "@/features/pay/forte";
import type { ClassicTariff } from "../../model/classic.types";
import {
  CLASSIC_DAY_DISCOUNT_TIERS,
  CLASSIC_FREE_WAITING_MIN,
  type ClassicPricing,
} from "../../lib/compute-classic-pricing";
import styles from "./classic-calc.module.scss";

function pickForteLang(locale: string): PayForteLang {
  if (locale === "kz" || locale === "en") return locale;
  return "ru";
}

type Props = {
  car: Car;
  tariff: ClassicTariff;
  hours: number;
  setHours: (n: number) => void;
  days: number;
  setDays: (n: number) => void;
  pricing: ClassicPricing;
  forceOpen?: boolean;
};

function pluralHours(n: number, t: ReturnType<typeof useTranslations>) {
  if (n === 1) return t("hours_one");
  if (n >= 2 && n <= 4) return t("hours_few");
  return t("hours_many");
}

function pluralDays(n: number, t: ReturnType<typeof useTranslations>) {
  if (n === 1) return t("days_one");
  if (n >= 2 && n <= 4) return t("days_few");
  return t("days_many");
}

export function ClassicCalc({
  car,
  tariff,
  hours,
  setHours,
  days,
  setDays,
  pricing,
  forceOpen,
}: Props) {
  const t = useTranslations("clientMap.calcTrip");
  const locale = useLocale();
  const [open, setOpen] = useState(true);
  const [flipped, setFlipped] = useState(false);
  const minHours = Math.max(1, car.hourly_min_hours || 1);

  const handleTopUp = () => {
    const amount = Math.max(1, Math.round(pricing.total));
    const returnUrl =
      typeof window !== "undefined"
        ? window.location.pathname + window.location.search
        : "/client/wallet";
    launchForteTopup({
      amount,
      returnUrl,
      language: pickForteLang(locale),
    });
  };

  useEffect(() => {
    if (forceOpen) setOpen(true);
  }, [forceOpen, tariff]);

  return (
    <div className={styles.calculator}>
      <div className={cn(styles.calculatorFlip, flipped && styles.calculatorFlipped)}>
        <div className={styles.calculatorFlipInner}>
          <div className={styles.calculatorFront}>
            <button
              type="button"
              className={styles.calculatorHeader}
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-label={open ? t("collapse") : t("expand")}
            >
              <h4 className={styles.calculatorTitle}>{t("title")}</h4>
              <MdKeyboardArrowDown
                size={20}
                className={cn(styles.calculatorChevron, !open && styles.calculatorChevronClosed)}
                aria-hidden
              />
            </button>

            <div className={cn(styles.calcBody, open && styles.calcBodyOpen)}>
              <p className={styles.calcSubline}>
                {t("selectTime")}
                {tariff !== "minute" && (
                  <span className={styles.calcOverrun}>
                    {t("overuse")} — {formatPrice(car.price_per_minute)}
                    {t("perMinute")}
                  </span>
                )}
              </p>

              {tariff === "hour" && (
                <>
                  <div className={styles.timeSelector}>
                    <button
                      type="button"
                      className={styles.timeBtn}
                      onClick={() => setHours(Math.max(minHours, hours - 1))}
                      disabled={hours <= minHours}
                      aria-label="−"
                    >
                      <MdRemove size={24} aria-hidden />
                    </button>
                    <div className={styles.timeValue}>
                      <span className={styles.timeNum}>{hours}</span>
                      <span className={styles.timeUnit}>{pluralHours(hours, t)}</span>
                    </div>
                    <button
                      type="button"
                      className={styles.timeBtn}
                      onClick={() => setHours(hours + 1)}
                      aria-label="+"
                    >
                      <MdAdd size={24} aria-hidden />
                    </button>
                  </div>
                  {minHours > 1 && (
                    <p className={styles.calcMinHint}>
                      {t("minRentHours", { hours: minHours })}
                    </p>
                  )}
                </>
              )}

              {tariff === "day" && (
                <div className={styles.timeSelector}>
                  <button
                    type="button"
                    className={styles.timeBtn}
                    onClick={() => setDays(Math.max(1, days - 1))}
                    aria-label="−"
                  >
                    <MdRemove size={24} aria-hidden />
                  </button>
                  <div className={styles.timeValue}>
                    <span className={styles.timeNum}>{days}</span>
                    <span className={styles.timeUnit}>{pluralDays(days, t)}</span>
                  </div>
                  <button
                    type="button"
                    className={styles.timeBtn}
                    onClick={() => setDays(days + 1)}
                    aria-label="+"
                  >
                    <MdAdd size={24} aria-hidden />
                  </button>
                </div>
              )}

              {tariff === "day" && (
                <div className={styles.calcDayDiscountBlock}>
                  <h5 className={styles.calcDayDiscountTitle}>{t("discountsTitle")}</h5>
                  {CLASSIC_DAY_DISCOUNT_TIERS.map(({ minDays, percent }) => {
                    const active = days >= minDays;
                    return (
                      <div
                        key={minDays}
                        className={cn(
                          styles.calcDayDiscountRow,
                          active && styles.calcDayDiscountRowActive
                        )}
                      >
                        <span>{t("discountFrom", { minDays })}</span>
                        <span className={styles.calcDayDiscountPercent}>
                          {t("discountPercent", { percent })}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className={styles.calcInfoLines}>
                <span className={styles.calcInfoLine}>
                  <MdAccessTime size={18} aria-hidden />
                  {t("freeWaiting", { minutes: CLASSIC_FREE_WAITING_MIN })}
                </span>
              </div>

              <div className={styles.calcBreakdown}>
                <div className={styles.calcRow}>
                  <span>{t("tripBreakdown")}</span>
                  <span className={styles.calcRowValue}>
                    {formatPrice(
                      tariff === "day" && pricing.dayDiscountAmount > 0
                        ? pricing.tripBase
                        : pricing.trip
                    )}
                  </span>
                </div>
                {tariff === "day" && pricing.dayDiscountAmount > 0 && (
                  <div className={styles.calcRow}>
                    <span>{t("discount", { percent: pricing.dayDiscountPercent })}</span>
                    <span className={styles.calcRowValueDiscount}>
                      −{formatPrice(pricing.dayDiscountAmount)}
                    </span>
                  </div>
                )}
                {tariff !== "day" && (
                  <div className={styles.calcRow}>
                    <span>{t("doorOpening")}</span>
                    <span className={styles.calcRowValue}>{formatPrice(pricing.openPrice)}</span>
                  </div>
                )}
              </div>

              <div className={styles.calcTotal}>
                <span>{t("total")}</span>
                <span className={styles.calcTotalValue}>{formatPrice(pricing.total)}</span>
              </div>

              {tariff !== "day" && (
                <p className={styles.calcNote}>
                  <MdInfoOutline size={16} aria-hidden />
                  {t("doorOpeningNote", { price: formatPrice(pricing.openPrice) })}
                </p>
              )}

              <button
                type="button"
                className={styles.calcWalletBtn}
                onClick={handleTopUp}
              >
                {t("topUpWallet")}
              </button>

              <button
                type="button"
                className={styles.calculatorHowItWorks}
                onClick={() => setFlipped(true)}
                aria-label={t("howItWorks")}
              >
                <MdHelpOutline
                  size={20}
                  className={styles.calculatorHowItWorksIcon}
                  aria-hidden
                />
                <span className={styles.calculatorHowItWorksText}>{t("howItWorks")}</span>
              </button>
            </div>
          </div>

          <div className={styles.calculatorBack}>
            <h4 className={styles.depositTitle}>{t("noDeposit")}</h4>
            <div className={styles.depositContent}>
              <p className={styles.depositIntro}>{t("depositIntro")}</p>
              {tariff === "minute" ? (
                <div className={styles.depositBullets}>
                  <div className={styles.depositBullet}>
                    <span className={styles.depositBulletNum}>1</span>
                    <span>{t("minuteTariffBullet1")}</span>
                  </div>
                  <div className={styles.depositBullet}>
                    <span className={styles.depositBulletNum}>2</span>
                    <span>{t("tripStartAmount")}</span>
                  </div>
                </div>
              ) : (
                <div className={styles.depositBullets}>
                  <div className={styles.depositBullet}>
                    <span className={styles.depositBulletNum}>1</span>
                    <span>{t("selectedTariff")}</span>
                  </div>
                  <div className={styles.depositBullet}>
                    <span className={styles.depositBulletNum}>2</span>
                    <span>{tariff === "hour" ? t("tripStartHour") : t("tripStartDay")}</span>
                  </div>
                </div>
              )}
              <div className={styles.depositFooter}>
                <MdCreditCard size={18} className={styles.depositFooterIcon} aria-hidden />
                <span>{t("balanceNote")}</span>
              </div>
            </div>
            <button
              type="button"
              className={styles.calculatorBackBtn}
              onClick={() => setFlipped(false)}
              aria-label={t("backToCalc")}
            >
              <MdChevronLeft
                size={20}
                className={styles.calculatorBackBtnIcon}
                aria-hidden
              />
              <span className={styles.calculatorBackBtnText}>{t("backToCalc")}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
