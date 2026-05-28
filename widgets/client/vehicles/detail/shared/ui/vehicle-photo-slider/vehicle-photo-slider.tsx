"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { MdChevronLeft, MdChevronRight, MdClose } from "react-icons/md";
import { useTranslations } from "next-intl";
import { getImageUrl } from "@/shared/utils/imageUtils";
import { cn } from "@/shared/lib/utils";
import styles from "./vehicle-photo-slider.module.scss";

type Props = {
  photos: string[];
  name: string;
};

function FullscreenPhotoViewer({
  urls,
  initialIndex,
  onClose,
}: {
  urls: string[];
  initialIndex: number;
  onClose: () => void;
}) {
  const t = useTranslations("clientMap.photoSlider");
  const [idx, setIdx] = useState(initialIndex);
  const currentUrl = urls[idx] ?? urls[0];

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") setIdx((i) => (i - 1 + urls.length) % urls.length);
      if (e.key === "ArrowRight") setIdx((i) => (i + 1) % urls.length);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose, urls.length]);

  const prev = () => setIdx((i) => (i - 1 + urls.length) % urls.length);
  const next = () => setIdx((i) => (i + 1) % urls.length);

  return (
    <div
      className={styles.fullscreen}
      role="dialog"
      aria-modal="true"
      aria-label={t("fullscreen")}
      onClick={onClose}
    >
      <button
        type="button"
        className={styles.fullscreenClose}
        onClick={onClose}
        aria-label={t("close")}
      >
        <MdClose size={24} aria-hidden />
      </button>
      <div className={styles.fullscreenImgWrap} onClick={(e) => e.stopPropagation()}>
        <img src={currentUrl} alt="" className={styles.fullscreenImg} draggable={false} />
      </div>
      {urls.length > 1 && (
        <>
          <button
            type="button"
            className={cn(styles.fullscreenBtn, styles.fullscreenBtnLeft)}
            onClick={(e) => {
              e.stopPropagation();
              prev();
            }}
            aria-label={t("prevPhoto")}
          >
            <MdChevronLeft size={28} aria-hidden />
          </button>
          <button
            type="button"
            className={cn(styles.fullscreenBtn, styles.fullscreenBtnRight)}
            onClick={(e) => {
              e.stopPropagation();
              next();
            }}
            aria-label={t("nextPhoto")}
          >
            <MdChevronRight size={28} aria-hidden />
          </button>
          <div className={styles.fullscreenDots}>
            {urls.map((_, i) => (
              <button
                key={i}
                type="button"
                className={cn(styles.fullscreenDot, i === idx && styles.fullscreenDotActive)}
                onClick={(e) => {
                  e.stopPropagation();
                  setIdx(i);
                }}
                aria-label={t("photo", { number: i + 1 })}
                aria-current={i === idx ? "true" : undefined}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export function VehiclePhotoSlider({ photos, name }: Props) {
  const t = useTranslations("clientMap.photoSlider");
  const [idx, setIdx] = useState(0);
  const [fullscreen, setFullscreen] = useState<{ urls: string[]; index: number } | null>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const urls = useMemo(
    () => photos.map((p) => getImageUrl(p)).filter(Boolean) as string[],
    [photos]
  );

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const slide = track.children[idx] as HTMLElement | undefined;
    if (slide) {
      slide.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
    }
  }, [idx]);

  if (urls.length === 0) return null;

  const prev = () => setIdx((i) => (i - 1 + urls.length) % urls.length);
  const next = () => setIdx((i) => (i + 1) % urls.length);

  return (
    <>
      <div className={styles.slider}>
        <div className={styles.sliderTrack} ref={trackRef}>
          {urls.map((url, i) => (
            <button
              key={i}
              type="button"
              className={styles.sliderSlide}
              onClick={() => setFullscreen({ urls, index: i })}
              aria-label={t("openPhoto", { number: i + 1 })}
            >
              <img
                src={url}
                alt={`${name} ${i + 1}`}
                className={styles.sliderImg}
                draggable={false}
              />
            </button>
          ))}
        </div>
        {urls.length > 1 && (
          <>
            <button
              type="button"
              className={cn(styles.sliderBtn, styles.sliderBtnLeft)}
              onClick={prev}
              aria-label={t("prevPhoto")}
            >
              <MdChevronLeft size={24} aria-hidden />
            </button>
            <button
              type="button"
              className={cn(styles.sliderBtn, styles.sliderBtnRight)}
              onClick={next}
              aria-label={t("nextPhoto")}
            >
              <MdChevronRight size={24} aria-hidden />
            </button>
            <div className={styles.sliderDots}>
              {urls.map((_, i) => (
                <span
                  key={i}
                  className={cn(styles.sliderDot, i === idx && styles.sliderDotActive)}
                />
              ))}
            </div>
          </>
        )}
      </div>
      {fullscreen &&
        typeof document !== "undefined" &&
        createPortal(
          <FullscreenPhotoViewer
            urls={fullscreen.urls}
            initialIndex={fullscreen.index}
            onClose={() => setFullscreen(null)}
          />,
          document.body
        )}
    </>
  );
}
