"use client";

import React from "react";
import { MdCheckCircle, MdVisibility } from "react-icons/md";
import { getImageUrl } from "@/shared/utils/imageUtils";
import styles from "./doc-thumb.module.scss";

export interface DocThumbProps {
  url: string | null | undefined;
  small?: boolean;
  onOpenClick?: () => void;
  openPhotoAriaLabel?: string;
}

export function DocThumb({
  url,
  small = false,
  onOpenClick,
  openPhotoAriaLabel,
}: DocThumbProps) {
  const src = getImageUrl(url);
  return (
    <div className={`${styles.thumb} ${small ? styles.thumbSmall : ""}`}>
      {src ? (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img src={src} alt="" className={styles.thumbImg} />
      ) : (
        <span className={styles.thumbPlaceholder} aria-hidden />
      )}
      {url && onOpenClick && (
        <button
          type="button"
          className={`${styles.thumbOpen} ${small ? styles.thumbOpenSmall : ""}`}
          onClick={(e) => {
            e.stopPropagation();
            onOpenClick();
          }}
          aria-label={openPhotoAriaLabel ?? "Open photo"}
        >
          <MdVisibility size={small ? 15 : 18} aria-hidden />
        </button>
      )}
      {url && (
        <span className={styles.thumbCheck} aria-hidden>
          <MdCheckCircle size={small ? 16 : 18} />
        </span>
      )}
    </div>
  );
}
