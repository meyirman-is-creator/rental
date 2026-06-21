"use client";

import { LuStar, LuUser } from "react-icons/lu";
import { useTranslations } from "next-intl";
import {
  formatRenterFullName,
  type FleetRenter,
  type LastRental,
} from "@/entities/mechanic/vehicle";
import { getImageUrl } from "@/shared/utils/imageUtils";
import {
  OverviewPhotoViewer,
  useOverviewPhotoViewer,
} from "@/widgets/mechanic/inspection/overview";
import styles from "./last-renter-block.module.scss";

interface Props {
  renter: FleetRenter | null;
  rental: LastRental | null;
}

// Компактная карточка «Предыдущий клиент» для пульта IN_USE.
// Дополняет route-sheet и vehicle-state — даёт быстрый ответ: «в каком
// состоянии машину сдали и кому она принадлежала час назад». Берёт
// данные из /overview.last_renter + last_rental.
export function LastRenterBlock({ renter, rental }: Props) {
  const t = useTranslations("mechanicInspectionControl.lastRenter");
  const viewer = useOverviewPhotoViewer();

  const fullName = renter ? formatRenterFullName(renter) : "";
  const avatar = renter?.selfieUrl ? getImageUrl(renter.selfieUrl) : null;
  const rating = rental?.rating ?? null;
  const photosBefore = rental?.photosBefore ?? [];
  const photosAfter = rental?.photosAfter ?? [];
  const hasPhotos = photosBefore.length > 0 || photosAfter.length > 0;
  const review = rental?.reviewComment ?? null;

  if (!renter && !rental) {
    return (
      <section className={styles.card} aria-label={t("title")}>
        <p className={styles.subtitle}>{t("title")}</p>
        <p className={styles.empty}>{t("emptyHint")}</p>
      </section>
    );
  }

  return (
    <section className={styles.card} aria-label={t("title")}>
      <div className={styles.head}>
        <div className={styles.avatar} aria-hidden>
          {avatar ? (
            <img src={avatar} alt="" />
          ) : (
            <LuUser size={22} />
          )}
        </div>
        <div className={styles.headInfo}>
          <span className={styles.subtitle}>{t("title")}</span>
          <span className={styles.name}>{fullName || t("anonymous")}</span>
          <div className={styles.metaRow}>
            {renter?.tariff ? (
              <span className={styles.metaItem}>
                {t("tariff")}: <strong>{renter.tariff}</strong>
              </span>
            ) : null}
            {rating != null ? (
              <span className={styles.ratingChip}>
                <LuStar size={12} fill="currentColor" aria-hidden />
                {rating.toFixed(1)}
              </span>
            ) : null}
          </div>
        </div>
      </div>

      {review ? <p className={styles.review}>“{review}”</p> : null}

      {hasPhotos ? (
        <div className={styles.photosWrap}>
          {photosBefore.length > 0 ? (
            <PhotosStrip
              title={t("photosBefore")}
              photos={photosBefore}
              viewer={viewer}
            />
          ) : null}
          {photosAfter.length > 0 ? (
            <PhotosStrip
              title={t("photosAfter")}
              photos={photosAfter}
              viewer={viewer}
            />
          ) : null}
        </div>
      ) : null}

      <OverviewPhotoViewer
        open={viewer.isOpen}
        urls={viewer.viewer?.urls}
        index={viewer.viewer?.index}
        onIndexChange={viewer.setIndex}
        title={viewer.viewer?.title}
        onClose={viewer.closePhoto}
        closeAriaLabel={t("title")}
      />
    </section>
  );
}

function PhotosStrip({
  title,
  photos,
  viewer,
}: {
  title: string;
  photos: string[];
  viewer: ReturnType<typeof useOverviewPhotoViewer>;
}) {
  return (
    <>
      <p className={styles.photosTitle}>{title}</p>
      <div className={styles.photosRow}>
        {photos.map((url, idx) => (
          <button
            key={`${url}-${idx}`}
            type="button"
            className={styles.photo}
            onClick={() => viewer.openPhoto(url, title)}
            aria-label={`${title} ${idx + 1}`}
          >
            <img src={getImageUrl(url) ?? undefined} alt="" loading="lazy" />
          </button>
        ))}
      </div>
    </>
  );
}
