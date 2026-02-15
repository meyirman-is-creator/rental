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

function pluralHours(n: number) {
  if (n === 1) return "Час";
  if (n >= 2 && n <= 4) return "Часа";
  return "Часов";
}

function pluralDays(n: number) {
  if (n === 1) return "День";
  if (n >= 2 && n <= 4) return "Дня";
  return "Дней";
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
              aria-label={calculatorOpen ? "Свернуть калькулятор" : "Развернуть калькулятор"}
            >
              <h4 className={styles.calculatorTitle}>Рассчитать поездку</h4>
              <MdKeyboardArrowDown
                size={20}
                className={`${styles.calculatorChevron} ${calculatorOpen ? "" : styles.calculatorChevronClosed}`}
                aria-hidden
              />
            </button>

            <div className={`${styles.calcBody} ${calculatorOpen ? styles.calcBodyOpen : ""}`}>
              <p className={styles.calcSubline}>
                Выберите нужное время
                {calcMode !== "minute" && (
                  <span className={styles.calcOverrun}>
                    Перерасход — {formatPrice(car.price_per_minute)}/минута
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
                    <span className={styles.timeUnit}>{pluralHours(hours)}</span>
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
                      {m} мин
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
                    <span className={styles.timeUnit}>{pluralDays(days)}</span>
                  </div>
                  <button type="button" className={styles.timeBtn} onClick={() => setDays((d) => d + 1)}>
                    <MdAdd size={24} aria-hidden />
                  </button>
                </div>
              )}

              {calcMode === "day" && (
                <div className={styles.calcDayDiscountBlock}>
                  <h5 className={styles.calcDayDiscountTitle}>Скидки при длительной аренде</h5>
                  {DAY_DISCOUNT_TIERS.map(({ minDays, percent }) => (
                    <div key={minDays} className={styles.calcDayDiscountRow}>
                      <span>От {minDays} дней:</span>
                      <span className={styles.calcDayDiscountPercent}>скидка {percent}%</span>
                    </div>
                  ))}
                </div>
              )}

              <div className={styles.calcInfoLines}>
                <span className={styles.calcInfoLine}>
                  <MdLocalGasStation size={18} aria-hidden />
                  Стоимость заправки — {formatPrice(FUEL_PER_LITER)}/литр
                </span>
                <span className={styles.calcInfoLine}>
                  <MdAccessTime size={18} aria-hidden />
                  {FREE_WAITING_MIN} минут бесплатное ожидание
                </span>
              </div>

              <div className={styles.calcBreakdown}>
                <div className={styles.calcRow}>
                  <span>Расчет поездки</span>
                  <span className={styles.calcRowValue}>
                    {formatPrice(calcMode === "day" && dayDiscountAmount > 0 ? tripCalculationBase : tripCalculation)}
                  </span>
                </div>
                {calcMode === "day" && dayDiscountAmount > 0 && (
                  <div className={styles.calcRow}>
                    <span>Скидка {dayDiscountPercent}%</span>
                    <span className={styles.calcRowValueDiscount}>−{formatPrice(dayDiscountAmount)}</span>
                  </div>
                )}
                <div className={styles.calcRow}>
                  <span>Депозит</span>
                  <span className={styles.calcRowValue}>{formatPrice(DEPOSIT)}</span>
                </div>
                <div className={styles.calcRow}>
                  <span>Открытие двери</span>
                  <span className={styles.calcRowValue}>{formatPrice(car.open_price)}</span>
                </div>
              </div>

              <div className={styles.calcTotal}>
                <span>Итого</span>
                <span className={styles.calcTotalValue}>{formatPrice(total)}</span>
              </div>

              <p className={styles.calcNote}>
                <MdInfoOutline size={16} aria-hidden />
                Стоимость за открытие двери {formatPrice(car.open_price)}, включено в стоимость
              </p>

              <button type="button" className={styles.calcWalletBtn}>
                Пополнить кошелёк
              </button>

              <button
                type="button"
                className={styles.calculatorHowItWorks}
                onClick={() => setIsFlipped(true)}
                aria-label="Как это работает?"
              >
                <MdHelpOutline size={20} className={styles.calculatorHowItWorksIcon} aria-hidden />
                <span className={styles.calculatorHowItWorksText}>Как это работает?</span>
              </button>
            </div>
          </div>

          <div className={styles.calculatorBack}>
            <h4 className={styles.depositTitle}>Депозит не требуется</h4>
            <div className={styles.depositContent}>
              <p className={styles.depositIntro}>
                Однако для начала поездки на вашем балансе должна быть сумма не менее:
              </p>
              {tariff === "minute" ? (
                <div className={styles.depositBullets}>
                  <div className={styles.depositBullet}>
                    <span className={styles.depositBulletNum}>1</span>
                    <span>
                      Двум часам аренды в минутном тарифе (Списание средств за аренду производится с
                      баланса в зависимости от фактического времени использования автомобиля)
                    </span>
                  </div>
                  <div className={styles.depositBullet}>
                    <span className={styles.depositBulletNum}>2</span>
                    <span>Сумма «старта поездки»</span>
                  </div>
                </div>
              ) : (
                <div className={styles.depositBullets}>
                  <div className={styles.depositBullet}>
                    <span className={styles.depositBulletNum}>1</span>
                    <span>Выбранному вами тарифу</span>
                  </div>
                  <div className={styles.depositBullet}>
                    <span className={styles.depositBulletNum}>2</span>
                    <span>
                      Сумма «старта поездки»
                      {tariff === "hour" ? " (для минутного и часового тарифа)" : " (для суточного тарифа)"}
                    </span>
                  </div>
                  <div className={styles.depositBullet}>
                    <span className={styles.depositBulletNum}>3</span>
                    <span>Резерв суммы на 20л топлива</span>
                  </div>
                  <div className={styles.depositBullet}>
                    <span className={styles.depositBulletNum}>4</span>
                    <span>
                      Резерв суммы на дополнительные {tariff === "hour" ? "60мин" : "1 день"} аренды авто
                    </span>
                  </div>
                </div>
              )}
              <div className={styles.depositFooter}>
                <MdCreditCard size={18} className={styles.depositFooterIcon} aria-hidden />
                <span>
                  Остаток от ранее пополненной суммы сохраняется на вашем балансе после завершения аренды
                  в указанный вами срок.
                </span>
              </div>
            </div>
            <button
              type="button"
              className={styles.calculatorBackBtn}
              onClick={() => setIsFlipped(false)}
              aria-label="Вернуться к калькулятору"
            >
              <MdChevronLeft size={20} className={styles.calculatorBackBtnIcon} aria-hidden />
              <span className={styles.calculatorBackBtnText}>Вернуться к калькулятору</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
