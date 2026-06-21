"use client";

import { getImageUrl } from "@/shared/utils/imageUtils";
import { OverviewPhotoViewer } from "../../photo-viewer/ui/overview-photo-viewer";
import { useOverviewPhotoViewer } from "../../photo-viewer/model/use-overview-photo-viewer";
import styles from "./inspection-photos-strip.module.scss";

interface Props {
  title: string;
  photos: string[];
}

// Дубль секции `photosBefore`/`photosAfter` из
// `widgets/mechanic/vehicles/map/last-rental-block` (без аватара/
// рейтинга/отзыва, нам тут только горизонтальная лента превью).
// Клик по миниатюре — открывает `MechanicPhotoViewer` (это shared
// feature, переиспользуем как утилиту — собственный viewer нам не нужен).
export function InspectionPhotosStrip({ title, photos }: Props) {
  const viewer = useOverviewPhotoViewer();
  if (!photos || photos.length === 0) return null;

  return (
    <section className={styles.block} aria-label={title}>
      <p className={styles.title}>{title}</p>
      <div className={styles.scroll}>
        {photos.map((url, i) => (
          <button
            key={`${url}-${i}`}
            type="button"
            className={styles.thumb}
            onClick={() => viewer.openPhotos(photos, i, title)}
            aria-label={title}
          >
            <img
              src={getImageUrl(url) ?? url}
              alt=""
              className={styles.thumbImg}
            />
          </button>
        ))}
      </div>

      <OverviewPhotoViewer
        open={viewer.isOpen}
        urls={viewer.viewer?.urls}
        index={viewer.viewer?.index}
        onIndexChange={viewer.setIndex}
        title={viewer.viewer?.title}
        onClose={viewer.closePhoto}
        closeAriaLabel={title}
      />
    </section>
  );
}
