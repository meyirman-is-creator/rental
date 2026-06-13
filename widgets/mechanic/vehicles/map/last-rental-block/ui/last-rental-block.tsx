"use client";

import { useTranslations } from "next-intl";
import { LuUser, LuStar } from "react-icons/lu";
import {
  formatRenterFullName,
  type FleetRenter,
  type LastRental,
} from "@/entities/mechanic/vehicle";
import { getImageUrl } from "@/shared/utils/imageUtils";
import {
  MechanicPhotoViewer,
  useMechanicPhotoViewer,
} from "@/features/mechanic/profile";
import styles from "./last-rental-block.module.scss";

interface Props {
  renter: FleetRenter | null;
  rental: LastRental | null;
}

function formatEndAt(value: string | null): string | null {
  if (!value) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleString();
}

export function LastRentalBlock({ renter, rental }: Props) {
  const t = useTranslations("mechanicVehiclesFleet.lastRental");
  const photoViewer = useMechanicPhotoViewer();

  const fullName = renter ? formatRenterFullName(renter) : "";
  const avatar = renter?.selfieUrl ? getImageUrl(renter.selfieUrl) : null;
  const endAt = formatEndAt(rental?.endAt ?? null);

  const photosBefore =
    rental?.photosBefore && rental.photosBefore.length > 0
      ? rental.photosBefore
      : renter?.photosBefore ?? [];
  const photosAfter =
    rental?.photosAfter && rental.photosAfter.length > 0
      ? rental.photosAfter
      : renter?.photosAfter ?? [];

  const rating = rental?.rating ?? null;
  const reviewComment = rental?.reviewComment ?? null;
  const ratingRounded =
    rating != null ? Math.max(0, Math.min(5, Math.round(rating))) : null;

  // Если совсем нет данных — не рисуем пустой блок.
  if (
    !renter &&
    !endAt &&
    photosBefore.length === 0 &&
    photosAfter.length === 0 &&
    rating == null &&
    !reviewComment
  ) {
    return null;
  }

  return (
    <section className={styles.block} aria-label={t("title")}>
      <h3 className={styles.title}>{t("title")}</h3>

      {renter ? (
        <div className={styles.head}>
          {avatar ? (
            <button
              type="button"
              className={styles.avatarBtn}
              onClick={() =>
                photoViewer.openPhoto(
                  renter.selfieUrl ?? "",
                  fullName || t("title"),
                )
              }
              aria-label={`${t("title")}${fullName ? ` — ${fullName}` : ""}`}
            >
              <img src={avatar} alt="" className={styles.avatarImg} />
            </button>
          ) : (
            <div className={styles.avatar}>
              <LuUser size={22} aria-hidden />
            </div>
          )}
          <div className={styles.info}>
            <span className={styles.name}>{fullName || "—"}</span>
            {renter.tariff ? (
              <span className={styles.tariff}>
                {t("tariff")}: {renter.tariff}
              </span>
            ) : null}
            {endAt ? <span className={styles.endAt}>{endAt}</span> : null}
          </div>
        </div>
      ) : endAt ? (
        <div className={styles.endAt}>{endAt}</div>
      ) : null}

      {ratingRounded != null ? (
        <div className={styles.ratingRow}>
          <span className={styles.stars} aria-hidden>
            {Array.from({ length: 5 }).map((_, i) => (
              <LuStar
                key={i}
                size={16}
                fill={i < ratingRounded ? "currentColor" : "none"}
                className={i < ratingRounded ? undefined : styles.starOff}
              />
            ))}
          </span>
          <span className={styles.ratingValue}>
            {rating!.toFixed(1)} / 5
          </span>
        </div>
      ) : null}

      {reviewComment ? (
        <div className={styles.review}>{reviewComment}</div>
      ) : null}

      {photosBefore.length > 0 ? (
        <div>
          <p className={styles.photosTitle}>{t("photosBefore")}</p>
          <div className={styles.photosScroll}>
            {photosBefore.map((url, i) => (
              <button
                key={`before-${url}-${i}`}
                type="button"
                className={styles.thumb}
                onClick={() =>
                  photoViewer.openPhotos(photosBefore, i, t("photosBefore"))
                }
                aria-label={t("photosBefore")}
              >
                <img
                  src={getImageUrl(url) ?? url}
                  alt=""
                  className={styles.thumbImg}
                />
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {photosAfter.length > 0 ? (
        <div>
          <p className={styles.photosTitle}>{t("photosAfter")}</p>
          <div className={styles.photosScroll}>
            {photosAfter.map((url, i) => (
              <button
                key={`after-${url}-${i}`}
                type="button"
                className={styles.thumb}
                onClick={() =>
                  photoViewer.openPhotos(photosAfter, i, t("photosAfter"))
                }
                aria-label={t("photosAfter")}
              >
                <img
                  src={getImageUrl(url) ?? url}
                  alt=""
                  className={styles.thumbImg}
                />
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <MechanicPhotoViewer
        open={photoViewer.isOpen}
        urls={photoViewer.viewer?.urls}
        index={photoViewer.viewer?.index}
        onIndexChange={photoViewer.setIndex}
        title={photoViewer.viewer?.title}
        onClose={photoViewer.closePhoto}
        closeAriaLabel={t("title")}
      />
    </section>
  );
}
