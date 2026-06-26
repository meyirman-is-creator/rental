"use client";

import { useMemo, useState } from "react";
import { IoCarSportOutline } from "react-icons/io5";
import { MdChevronLeft, MdChevronRight } from "react-icons/md";
import { getImageUrl } from "@/shared/utils/imageUtils";
import styles from "./car-photo-slider.module.scss";

interface Props {
  photos: string[];
  alt?: string;
}

// Слайдер фото машины под клиентский overview /client/rent/{id}.
// Дублирует механиковский car-photo-slider:
//   - hero-высота 320px (без верхнего скругления, с нижним 20px);
//   - стрелки prev/next, dots внизу;
//   - placeholder с иконкой машины при пустом массиве фото;
//   - getImageUrl нормализует относительные uploads/-пути в MinIO-origin.
export function CarPhotoSlider({ photos, alt = "" }: Props) {
  const [index, setIndex] = useState(0);
  const urls = useMemo(
    () => photos.map((p) => getImageUrl(p)).filter(Boolean) as string[],
    [photos],
  );

  if (urls.length === 0) {
    return (
      <div className={styles.wrap}>
        <div className={styles.placeholder}>
          <IoCarSportOutline size={56} aria-hidden />
        </div>
      </div>
    );
  }

  const hasMultiple = urls.length > 1;
  const prev = () => setIndex((i) => (i - 1 + urls.length) % urls.length);
  const next = () => setIndex((i) => (i + 1) % urls.length);

  return (
    <div className={styles.wrap}>
      <img
        src={urls[index] ?? urls[0]}
        alt={alt}
        className={styles.image}
        decoding="async"
      />
      {hasMultiple ? (
        <>
          <button
            type="button"
            className={`${styles.arrow} ${styles.arrowLeft}`}
            onClick={(e) => {
              e.stopPropagation();
              prev();
            }}
            aria-label="prev"
          >
            <MdChevronLeft size={22} aria-hidden />
          </button>
          <button
            type="button"
            className={`${styles.arrow} ${styles.arrowRight}`}
            onClick={(e) => {
              e.stopPropagation();
              next();
            }}
            aria-label="next"
          >
            <MdChevronRight size={22} aria-hidden />
          </button>
          <div className={styles.dots}>
            {urls.map((_, i) => (
              <button
                key={i}
                type="button"
                className={`${styles.dot} ${i === index ? styles.dotActive : ""}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setIndex(i);
                }}
                aria-label={`photo ${i + 1}`}
              />
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}
