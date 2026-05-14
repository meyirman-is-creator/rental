"use client";

import React from "react";
import { Star } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ClientTripDetail } from "@/entities/client/trip/detail";
import styles from "@/page-layers/client/trips/detail/ui/client-trip-detail-page.module.scss";

interface ClientTripReviewCardProps {
  trip: ClientTripDetail;
}

const MAX_STARS = 5;

/**
 * Карточка отзыва клиента о поездке (только отзыв клиента, без отзыва механика).
 * Отображается, только если есть рейтинг либо комментарий.
 */
export function ClientTripReviewCard({ trip }: ClientTripReviewCardProps) {
  const t = useTranslations("clientTripDetail");

  const rating = trip.rating != null ? Math.max(0, Math.round(trip.rating)) : 0;
  const comment = trip.review_comment?.trim() ?? "";

  if (!rating && !comment) return null;

  return (
    <section className={styles.reviewSection}>
      <h3 className={styles.reviewTitle}>{t("review.title")}</h3>

      <div className={styles.reviewCard}>
        {rating > 0 ? (
          <div className={styles.reviewRating}>
            <span className={styles.reviewStars} aria-hidden>
              {Array.from({ length: MAX_STARS }).map((_, i) => (
                <Star
                  key={i}
                  size={16}
                  strokeWidth={1.8}
                  fill={i < rating ? "currentColor" : "none"}
                />
              ))}
            </span>
            <span>
              {rating}/{MAX_STARS}
            </span>
          </div>
        ) : (
          <p className={styles.reviewEmpty}>{t("review.noRating")}</p>
        )}

        {comment && <p className={styles.reviewComment}>{comment}</p>}
      </div>
    </section>
  );
}
