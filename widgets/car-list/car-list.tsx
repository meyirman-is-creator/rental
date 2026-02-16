"use client";

import React, { useMemo, useState } from "react";
import { Car } from "@/shared/types/car";
import { getImageUrl } from "@/shared/utils/imageUtils";
import { formatPrice } from "@/shared/lib/utils";
import { IoCarSportOutline } from "react-icons/io5";
import { MdChevronLeft, MdChevronRight } from "react-icons/md";
import styles from "@/page-layers/client-list/ui/client-list-page.module.scss";

// ─── Photo slider ─────────────────────────────────────────────
function CardPhotoSlider({
  photos,
  name,
  rented,
}: {
  photos: string[];
  name: string;
  rented: boolean;
}) {
  const [index, setIndex] = useState(0);
  const urls = useMemo(
    () => photos.map((p) => getImageUrl(p)).filter(Boolean) as string[],
    [photos]
  );

  if (urls.length === 0) {
    return (
      <div className={`${styles.cardPhoto} ${rented ? styles.cardPhotoRented : ""}`}>
        <div className={styles.cardPhotoPlaceholder}>
          <IoCarSportOutline size={40} />
        </div>
      </div>
    );
  }

  const hasMultiple = urls.length > 1;
  const prev = () => setIndex((i) => (i - 1 + urls.length) % urls.length);
  const next = () => setIndex((i) => (i + 1) % urls.length);

  return (
    <div className={`${styles.cardPhoto} ${rented ? styles.cardPhotoRented : ""}`}>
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
              e.stopPropagation();
              prev();
            }}
            aria-label="Предыдущее фото"
          >
            <MdChevronLeft size={22} />
          </button>
          <button
            type="button"
            className={`${styles.cardArrow} ${styles.cardArrowRight}`}
            onClick={(e) => {
              e.stopPropagation();
              next();
            }}
            aria-label="Следующее фото"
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
                  e.stopPropagation();
                  setIndex(i);
                }}
                aria-label={`Фото ${i + 1}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

// ─── Car card ─────────────────────────────────────────────────
function CarListCard({
  car,
  onFreeCarClick,
}: {
  car: Car;
  onFreeCarClick?: (car: Car) => void;
}) {
  const isFree = car.status.toUpperCase() === "FREE";

  const handleClick = () => {
    if (isFree && onFreeCarClick) {
      onFreeCarClick(car);
    }
  };

  return (
    <div className={styles.card} onClick={handleClick}>
      <CardPhotoSlider
        photos={car.photos ?? []}
        name={car.name}
        rented={!isFree}
      />
      <div className={styles.cardBottom}>
        <div className={styles.cardBottomLeft}>
          <h3 className={styles.cardName}>{car.name}</h3>
          <span
            className={`${styles.cardStatus} ${isFree ? styles.cardStatusFree : styles.cardStatusRented}`}
          >
            {isFree ? "Свободна" : "В аренде"}
          </span>
        </div>
        <span className={styles.cardPlate}>{car.plate_number}</span>
      </div>
      <div className={styles.cardPrices}>
        <div className={styles.cardPriceItem}>
          <span className={styles.cardPriceLabel}>мин</span>
          <span className={styles.cardPriceValue}>
            {formatPrice(car.price_per_minute)}
          </span>
        </div>
        <div className={styles.cardPriceDivider} />
        <div className={styles.cardPriceItem}>
          <span className={styles.cardPriceLabel}>час</span>
          <span className={styles.cardPriceValue}>
            {formatPrice(car.price_per_hour)}
          </span>
        </div>
        <div className={styles.cardPriceDivider} />
        <div className={styles.cardPriceItem}>
          <span className={styles.cardPriceLabel}>сутки</span>
          <span className={styles.cardPriceValue}>
            {formatPrice(car.price_per_day)}
          </span>
        </div>
      </div>
    </div>
  );
}

// ─── List ────────────────────────────────────────────────────
export function CarList({
  cars,
  onFreeCarClick,
}: {
  cars: Car[];
  onFreeCarClick?: (car: Car) => void;
}) {
  return (
    <div className={styles.list}>
      {cars.map((car) => (
        <CarListCard
          key={car.id}
          car={car}
          onFreeCarClick={onFreeCarClick}
        />
      ))}
      {cars.length === 0 && (
        <div className={styles.empty}>
          <p>Ничего не найдено</p>
        </div>
      )}
    </div>
  );
}
