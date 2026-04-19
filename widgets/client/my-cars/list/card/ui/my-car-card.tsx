"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { IoCarSportOutline } from "react-icons/io5";
import { MdChevronLeft, MdChevronRight } from "react-icons/md";
import type { MyCar } from "@/entities/client/my-car/list";
import { getImageUrl } from "@/shared/utils/imageUtils";
import { formatPrice } from "@/shared/lib/utils";
import { AvailabilityBadge } from "@/features/client/my-cars/list/availability-badge";
import styles from "@/page-layers/client/my-cars/list/ui/client-my-cars-page.module.scss";

function MyCarPhotoSlider({
  photos,
  name,
  children,
}: {
  photos: string[];
  name: string;
  children?: React.ReactNode;
}) {
  const t = useTranslations("clientMyCars.card");
  const [index, setIndex] = useState(0);
  const urls = useMemo(
    () => photos.map((p) => getImageUrl(p)).filter(Boolean) as string[],
    [photos],
  );

  if (urls.length === 0) {
    return (
      <div className={styles.cardPhotoWrap}>
        <div className={styles.cardPhotoPlaceholder}>
          <IoCarSportOutline size={40} />
        </div>
        {children}
      </div>
    );
  }

  const hasMultiple = urls.length > 1;
  const prev = () => setIndex((i) => (i - 1 + urls.length) % urls.length);
  const next = () => setIndex((i) => (i + 1) % urls.length);

  return (
    <div className={styles.cardPhotoWrap}>
      <img
        src={urls[index] ?? urls[0]}
        alt={name}
        className={styles.cardPhotoImg}
      />
      {hasMultiple && (
        <>
          <button
            type="button"
            className={`${styles.cardArrow} ${styles.cardArrowLeft}`}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              prev();
            }}
            aria-label={t("prevPhoto")}
          >
            <MdChevronLeft size={22} />
          </button>
          <button
            type="button"
            className={`${styles.cardArrow} ${styles.cardArrowRight}`}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              next();
            }}
            aria-label={t("nextPhoto")}
          >
            <MdChevronRight size={22} />
          </button>
          <div className={styles.cardPhotoDots}>
            {urls.map((_, i) => (
              <button
                key={i}
                type="button"
                className={`${styles.cardPhotoDot} ${i === index ? styles.cardPhotoDotActive : ""}`}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setIndex(i);
                }}
                aria-label={t("photo", { number: i + 1 })}
              />
            ))}
          </div>
        </>
      )}
      {children}
    </div>
  );
}

export function MyCarCard({ car }: { car: MyCar }) {
  const router = useRouter();
  const tPricing = useTranslations("common.pricing");
  const detailHref = `/client/my-cars/${car.id}`;

  const goToDetail = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    if (target.closest("button")) return;
    router.push(detailHref);
  };

  return (
    <div
      className={styles.card}
      role="link"
      tabIndex={0}
      aria-label={car.name}
      onClick={goToDetail}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          router.push(detailHref);
        }
      }}
    >
      <MyCarPhotoSlider photos={car.photos ?? []} name={car.name}>
        <AvailabilityBadge timer={car.timer} />
      </MyCarPhotoSlider>

      <div className={styles.cardBottom}>
        <div className={styles.cardBottomLeft}>
          <h3 className={styles.cardName}>{car.name}</h3>
          <div className={styles.cardMeta}>
            {car.auto_class && (
              <span className={styles.cardMetaChip}>{car.auto_class}</span>
            )}
            {car.year && <span>{car.year}</span>}
            {car.color && <span>{car.color}</span>}
          </div>
        </div>
        <span className={styles.cardPlate}>{car.plate_number}</span>
      </div>

      <div className={styles.cardPrices}>
        <div className={styles.cardPriceItem}>
          <span className={styles.cardPriceLabel}>{tPricing("minute")}</span>
          <span className={styles.cardPriceValue}>
            {formatPrice(car.price_per_minute ?? 0)}
          </span>
        </div>
        <div className={styles.cardPriceDivider} />
        <div className={styles.cardPriceItem}>
          <span className={styles.cardPriceLabel}>{tPricing("hour")}</span>
          <span className={styles.cardPriceValue}>
            {formatPrice(car.price_per_hour ?? 0)}
          </span>
        </div>
        <div className={styles.cardPriceDivider} />
        <div className={styles.cardPriceItem}>
          <span className={styles.cardPriceLabel}>{tPricing("day")}</span>
          <span className={styles.cardPriceValue}>
            {formatPrice(car.price_per_day ?? 0)}
          </span>
        </div>
      </div>
    </div>
  );
}
