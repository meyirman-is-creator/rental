"use client";

import { useMemo, useState } from "react";
import { IoCarSportOutline } from "react-icons/io5";
import { MdChevronLeft, MdChevronRight } from "react-icons/md";
import { getImageUrl } from "@/shared/utils/imageUtils";
import {
  MechanicPhotoViewer,
  useMechanicPhotoViewer,
} from "@/features/mechanic/profile";
import styles from "./photo-slider.module.scss";

interface Props {
  photos: string[];
  alt?: string;
}

export function PhotoSlider({ photos, alt = "" }: Props) {
  const [index, setIndex] = useState(0);
  const viewer = useMechanicPhotoViewer();
  const urls = useMemo(
    () => photos.map((p) => getImageUrl(p)).filter(Boolean) as string[],
    [photos],
  );

  if (urls.length === 0) {
    return (
      <div className={styles.wrap}>
        <div className={styles.placeholder}>
          <IoCarSportOutline size={40} aria-hidden />
        </div>
      </div>
    );
  }

  const hasMultiple = urls.length > 1;
  const prev = () => setIndex((i) => (i - 1 + urls.length) % urls.length);
  const next = () => setIndex((i) => (i + 1) % urls.length);
  const openFullscreen = () => viewer.openPhotos(urls, index, alt);

  return (
    <div className={styles.wrap}>
      <button
        type="button"
        className={styles.imageBtn}
        onClick={(e) => {
          e.stopPropagation();
          openFullscreen();
        }}
        aria-label={alt || "photo"}
      >
        <img
          src={urls[index] ?? urls[0]}
          alt={alt}
          className={styles.image}
          decoding="async"
        />
      </button>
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

      <MechanicPhotoViewer
        open={viewer.isOpen}
        urls={viewer.viewer?.urls}
        index={viewer.viewer?.index}
        onIndexChange={viewer.setIndex}
        title={viewer.viewer?.title}
        onClose={viewer.closePhoto}
        closeAriaLabel={alt || "close"}
        zoomable
      />
    </div>
  );
}
