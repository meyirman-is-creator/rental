"use client";

import React, { useMemo } from "react";
import { MdImageNotSupported, MdVisibility } from "react-icons/md";
import { useTranslations } from "next-intl";
import {
  useClientLightboxState,
  useClientPhotoGallery,
} from "@/features/client/trips/detail";
import { getImageUrl } from "@/shared/utils/imageUtils";
import styles from "@/page-layers/client/trips/detail/ui/client-trip-detail-page.module.scss";
import { ClientTripPhotoLightbox } from "./client-trip-photo-lightbox";

interface ClientTripPhotoSectionProps {
  title: string;
  photos: string[];
}

export function ClientTripPhotoSection({
  title,
  photos,
}: ClientTripPhotoSectionProps) {
  const t = useTranslations("clientTripDetail");
  const total = photos.length;
  const { scrollRef, indexLabel } = useClientPhotoGallery(total);
  const lightbox = useClientLightboxState(total);

  const resolveUrl = (raw: string): string => getImageUrl(raw) ?? "";

  const resolved = useMemo(
    () => photos.map((p) => resolveUrl(p)),
    [photos],
  );

  return (
    <section className={styles.photoSection}>
      <h3 className={styles.photoTitle}>{title}</h3>

      {total === 0 ? (
        <div className={styles.photoEmpty}>
          <MdImageNotSupported size={22} aria-hidden />
          <span>{t("photos.empty")}</span>
        </div>
      ) : (
        <div className={styles.photoCard}>
          <div ref={scrollRef} className={styles.photoScroll}>
            {resolved.map((url, idx) => (
              <button
                key={`${url}-${idx}`}
                type="button"
                data-photo-index={idx}
                className={styles.photoItem}
                onClick={() => lightbox.open(idx)}
                aria-label={`${t("openFullscreen")} · ${idx + 1}/${total}`}
              >
                <img
                  src={url}
                  alt=""
                  className={styles.photoImg}
                  draggable={false}
                />
                <span
                  className={styles.photoFullscreenBadge}
                  aria-hidden
                  title={t("openFullscreen")}
                >
                  <MdVisibility size={18} />
                </span>
              </button>
            ))}
          </div>

          {indexLabel && (
            <span className={styles.photoCounter}>{indexLabel}</span>
          )}
        </div>
      )}

      {lightbox.openIndex != null && (
        <ClientTripPhotoLightbox
          photos={photos}
          openIndex={lightbox.openIndex}
          onClose={lightbox.close}
          onPrev={lightbox.prev}
          onNext={lightbox.next}
          resolveUrl={resolveUrl}
        />
      )}
    </section>
  );
}
