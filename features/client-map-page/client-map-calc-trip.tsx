"use client";

import React, { useState, useMemo, useEffect } from "react";
import {
  MdAdd,
  MdRemove,
  MdChevronLeft,
  MdKeyboardArrowDown,
  MdLocalGasStation,
  MdAccessTime,
  MdInfoOutline,
  MdCreditCard,
  MdHelpOutline,
} from "react-icons/md";
import { useTranslations } from "next-intl";
import { Car } from "@/shared/types/car";
import { formatPrice } from "@/shared/lib/utils";
import styles from "@/page-layers/client-map/ui/client-map-page.module.scss";

export type TariffType = "minute" | "hour" | "day";

const DEPOSIT = 5000;
const FUEL_PER_LITER = 350;
const FREE_WAITING_MIN = 15;
const MINUTE_PRESETS = [5, 10, 15, 20, 30, 60] as const;

const DAY_DISCOUNT_TIERS: { minDays: number; percent: number }[] = [
  { minDays: 30, percent: 15 },
  { minDays: 7, percent: 10 },
  { minDays: 3, percent: 5 },
];

function getDayDiscountPercent(days: number): number {
  if (days >= 30) return 15;
  if (days >= 7) return 10;
  if (days >= 3) return 5;
  return 0;
}

function getPluralHours(n: number, t: ReturnType<typeof useTranslations>) {
  if (n === 1) return t("hours_one");
  if (n >= 2 && n <= 4) return t("hours_few");
  return t("hours_many");
}

function getPluralDays(n: number, t: ReturnType<typeof useTranslations>) {
  if (n === 1) return t("days_one");
  if (n >= 2 && n <= 4) return t("days_few");
  return t("days_many");
}

export function ClientMapCalcTrip({
  car,
  activeTariff,
  onTotalChange,
  forceOpen,
}: {
  car: Car;
  activeTariff: TariffType;
  onTotalChange: (total: number) => void;
  forceOpen?: boolean;
}) {
  const t = useTranslations("clientMap.calcTrip");
  const calcMode = activeTariff;
  const [calculatorOpen, setCalculatorOpen] = useState(true);
  const [hours, setHours] = useState(1);
  const [minutes, setMinutes] = useState(15);
  const [days, setDays] = useState(1);
  const [isFlipped, setIsFlipped] = useState(false);

  useEffect(() => {
    if (forceOpen) setCalculatorOpen(true);
  }, [forceOpen, activeTariff]);

  const tripCalculationBase = useMemo(() => {
    if (calcMode === "hour") return hours * car.price_per_hour;
    if (calcMode === "minute") return minutes * car.price_per_minute;
    return days * car.price_per_day;
  }, [calcMode, hours, minutes, days, car.price_per_hour, car.price_per_minute, car.price_per_day]);

  const dayDiscountPercent = calcMode === "day" ? getDayDiscountPercent(days) : 0;
  const dayDiscountAmount =
    calcMode === "day" && dayDiscountPercent > 0
      ? Math.round((tripCalculationBase * dayDiscountPercent) / 100)
      : 0;
  const tripCalculation = tripCalculationBase - dayDiscountAmount;
  const total = tripCalculation + DEPOSIT + car.open_price;
  const tariff = calcMode;

  useEffect(() => {
    onTotalChange(total);
  }, [total, onTotalChange]);

  return (
    <div className={styles.calculator}>
      <div className={`${styles.calculatorFlip} ${isFlipped ? styles.calculatorFlipped : ""}`}>
        <div className={styles.calculatorFlipInner}>
          <div className={styles.calculatorFront}>
            <button
              type="button"
              className={styles.calculatorHeader}
              onClick={() => setCalculatorOpen((o) => !o)}
              aria-expanded={calculatorOpen}
              aria-label={calculatorOpen ? t("collapse") : t("expand")}
            >
              <h4 className={styles.calculatorTitle}>{t("title")}</h4>
              <MdKeyboardArrowDown
                size={20}
                className={`${styles.calculatorChevron} ${calculatorOpen ? "" : styles.calculatorChevronClosed}`}
                aria-hidden
              />
            </button>

            <div className={`${styles.calcBody} ${calculatorOpen ? styles.calcBodyOpen : ""}`}>
              <p className={styles.calcSubline}>
                {t("selectTime")}
                {calcMode !== "minute" && (
                  <span className={styles.calcOverrun}>
                    {t("overuse")} — {formatPrice(car.price_per_minute)}{t("perMinute")}
                  </span>
                )}
              </p>

              {calcMode === "hour" && (
                <div className={styles.timeSelector}>
                  <button type="button" className={styles.timeBtn} onClick={() => setHours((h) => Math.max(1, h - 1))}>
                    <MdRemove size={24} aria-hidden />
                  </button>
                  <div className={styles.timeValue}>
                    <span className={styles.timeNum}>{hours}</span>
                    <span className={styles.timeUnit}>{getPluralHours(hours, t)}</span>
                  </div>
                  <button type="button" className={styles.timeBtn} onClick={() => setHours((h) => h + 1)}>
                    <MdAdd size={24} aria-hidden />
                  </button>
                </div>
              )}

              {calcMode === "minute" && (
                <div className={styles.minutePresets}>
                  {MINUTE_PRESETS.map((m) => (
                    <button
                      key={m}
                      type="button"
                      className={`${styles.minutePreset} ${minutes === m ? styles.minutePresetActive : ""}`}
                      onClick={() => setMinutes(m)}
                    >
                      {m} {t("min")}
                    </button>
                  ))}
                </div>
              )}

              {calcMode === "day" && (
                <div className={styles.timeSelector}>
                  <button type="button" className={styles.timeBtn} onClick={() => setDays((d) => Math.max(1, d - 1))}>
                    <MdRemove size={24} aria-hidden />
                  </button>
                  <div className={styles.timeValue}>
                    <span className={styles.timeNum}>{days}</span>
                    <span className={styles.timeUnit}>{getPluralDays(days, t)}</span>
                  </div>
                  <button type="button" className={styles.timeBtn} onClick={() => setDays((d) => d + 1)}>
                    <MdAdd size={24} aria-hidden />
                  </button>
                </div>
              )}

              {calcMode === "day" && (
                <div className={styles.calcDayDiscountBlock}>
                  <h5 className={styles.calcDayDiscountTitle}>{t("discountsTitle")}</h5>
                  {DAY_DISCOUNT_TIERS.map(({ minDays, percent }) => (
                    <div key={minDays} className={styles.calcDayDiscountRow}>
                      <span>{t("discountFrom", { minDays })}</span>
                      <span className={styles.calcDayDiscountPercent}>{t("discountPercent", { percent })}</span>
                    </div>
                  ))}
                </div>
              )}

              <div className={styles.calcInfoLines}>
                <span className={styles.calcInfoLine}>
                  <MdLocalGasStation size={18} aria-hidden />
                  {t("fuelCost")} — {formatPrice(FUEL_PER_LITER)}{t("perLiter")}
                </span>
                <span className={styles.calcInfoLine}>
                  <MdAccessTime size={18} aria-hidden />
                  {t("freeWaiting", { minutes: FREE_WAITING_MIN })}
                </span>
              </div>

              <div className={styles.calcBreakdown}>
                <div className={styles.calcRow}>
                  <span>{t("tripBreakdown")}</span>
                  <span className={styles.calcRowValue}>
                    {formatPrice(calcMode === "day" && dayDiscountAmount > 0 ? tripCalculationBase : tripCalculation)}
                  </span>
                </div>
                {calcMode === "day" && dayDiscountAmount > 0 && (
                  <div className={styles.calcRow}>
                    <span>{t("discount", { percent: dayDiscountPercent })}</span>
                    <span className={styles.calcRowValueDiscount}>−{formatPrice(dayDiscountAmount)}</span>
                  </div>
                )}
                <div className={styles.calcRow}>
                  <span>{t("depositLabel")}</span>
                  <span className={styles.calcRowValue}>{formatPrice(DEPOSIT)}</span>
                </div>
                <div className={styles.calcRow}>
                  <span>{t("doorOpening")}</span>
                  <span className={styles.calcRowValue}>{formatPrice(car.open_price)}</span>
                </div>
              </div>

              <div className={styles.calcTotal}>
                <span>{t("total")}</span>
                <span className={styles.calcTotalValue}>{formatPrice(total)}</span>
              </div>

              <p className={styles.calcNote}>
                <MdInfoOutline size={16} aria-hidden />
                {t("doorOpeningNote", { price: formatPrice(car.open_price) })}
              </p>

              <button type="button" className={styles.calcWalletBtn}>
                {t("topUpWallet")}
              </button>

              <button
                type="button"
                className={styles.calculatorHowItWorks}
                onClick={() => setIsFlipped(true)}
                aria-label={t("howItWorks")}
              >
                <MdHelpOutline size={20} className={styles.calculatorHowItWorksIcon} aria-hidden />
                <span className={styles.calculatorHowItWorksText}>{t("howItWorks")}</span>
              </button>
            </div>
          </div>

          <div className={styles.calculatorBack}>
            <h4 className={styles.depositTitle}>{t("noDeposit")}</h4>
            <div className={styles.depositContent}>
              <p className={styles.depositIntro}>
                {t("depositIntro")}
              </p>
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
                    <span>
                      {tariff === "hour" ? t("tripStartHour") : t("tripStartDay")}
                    </span>
                  </div>
                  <div className={styles.depositBullet}>
                    <span className={styles.depositBulletNum}>3</span>
                    <span>{t("fuelReserve")}</span>
                  </div>
                  <div className={styles.depositBullet}>
                    <span className={styles.depositBulletNum}>4</span>
                    <span>
                      {tariff === "hour" ? t("additionalReserveHour") : t("additionalReserveDay")}
                    </span>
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
              onClick={() => setIsFlipped(false)}
              aria-label={t("backToCalc")}
            >
              <MdChevronLeft size={20} className={styles.calculatorBackBtnIcon} aria-hidden />
              <span className={styles.calculatorBackBtnText}>{t("backToCalc")}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
