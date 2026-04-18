"use client";

import { useState } from "react";
import { useAppSelector } from "@/shared/lib/hooks";
import { selectRentalBalance } from "@/entities/client/rental";
import { formatPrice } from "@/shared/lib/utils";
import { MdStar } from "react-icons/md";
import styles from "./finish-rental-feature.module.scss";

export function FinishRentalFeature() {
  const balance = useAppSelector(selectRentalBalance);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");

  const isNegative = balance < 0;

  return (
    <div className={styles.finishRental}>
      <div className={styles.summaryCard}>
        <span className={styles.summaryTitle}>Итого за аренду</span>
        <div className={styles.summaryAmount}>{formatPrice(12500)}</div>
        <span className={styles.summaryDuration}>1 ч 23 мин</span>
      </div>

      <div
        className={`${styles.balanceCard} ${isNegative ? styles.balanceNegative : styles.balancePositive}`}
      >
        <span className={styles.balanceLabel}>Баланс</span>
        <span
          className={`${styles.balanceValue} ${isNegative ? styles.balanceValueNegative : styles.balanceValuePositive}`}
        >
          {formatPrice(balance)}
        </span>
      </div>

      {isNegative && (
        <button className={styles.topUpButton}>
          Пополнить баланс ({formatPrice(Math.abs(balance))})
        </button>
      )}

      <div className={styles.ratingSection}>
        <h3 className={styles.ratingTitle}>Оцените поездку</h3>
        <div className={styles.starsRow}>
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              className={`${styles.star} ${n <= rating ? styles.starActive : ""}`}
              onClick={() => setRating(n)}
            >
              <MdStar size={44} />
            </button>
          ))}
        </div>
      </div>

      <textarea
        className={styles.commentBox}
        placeholder="Оставьте комментарий о поездке (необязательно)"
        value={comment}
        onChange={(e) => setComment(e.target.value)}
      />
    </div>
  );
}
