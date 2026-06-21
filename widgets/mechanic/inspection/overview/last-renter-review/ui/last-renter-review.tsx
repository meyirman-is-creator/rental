"use client";

import { useTranslations } from "next-intl";
import { LuStar, LuUser } from "react-icons/lu";
import {
  formatRenterFullName,
  type FleetRenter,
  type LastRental,
} from "@/entities/mechanic/vehicle";
import { getImageUrl } from "@/shared/utils/imageUtils";
import { OverviewPhotoViewer } from "../../photo-viewer/ui/overview-photo-viewer";
import { useOverviewPhotoViewer } from "../../photo-viewer/model/use-overview-photo-viewer";
import styles from "./last-renter-review.module.scss";

interface Props {
  renter: FleetRenter | null;
  rental: LastRental | null;
}

// Дубль секций `.head`+`.ratingRow`+`.review`+`.endAt` из
// `widgets/mechanic/vehicles/map/last-rental-block`. Фото-полосы
// (before/after) у нас вынесены в `InspectionPhotosStrip` — здесь
// только аватар + ФИО + дата + звёзды + комментарий.
export function LastRenterReview({ renter, rental }: Props) {
  const t = useTranslations("mechanicInspectionOverview");
  const viewer = useOverviewPhotoViewer();

  const fullName = renter ? formatRenterFullName(renter) : "";
  const avatar = renter?.selfieUrl ? getImageUrl(renter.selfieUrl) : null;
  const endAt = formatEndAt(rental?.endAt ?? null);

  const rating = rental?.rating ?? null;
  const reviewComment = rental?.reviewComment ?? null;
  const ratingRounded =
    rating != null ? Math.max(0, Math.min(5, Math.round(rating))) : null;

  if (!renter && !endAt && rating == null && !reviewComment) {
    return null;
  }

  return (
    <section
      className={styles.block}
      aria-label={t("lastRenter.title")}
    >
      <p className={styles.title}>{t("lastRenter.title")}</p>

      {renter ? (
        <div className={styles.head}>
          {avatar ? (
            <button
              type="button"
              className={styles.avatarBtn}
              onClick={() =>
                viewer.openPhoto(
                  renter.selfieUrl ?? "",
                  fullName || t("lastRenter.title"),
                )
              }
              aria-label={`${t("lastRenter.title")}${fullName ? ` — ${fullName}` : ""}`}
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
                {t("lastRenter.tariff")}: {renter.tariff}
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
      ) : ratingRounded == null ? (
        <div className={styles.noReview}>{t("lastRenter.noReview")}</div>
      ) : null}

      <OverviewPhotoViewer
        open={viewer.isOpen}
        urls={viewer.viewer?.urls}
        index={viewer.viewer?.index}
        onIndexChange={viewer.setIndex}
        title={viewer.viewer?.title}
        onClose={viewer.closePhoto}
        closeAriaLabel={t("lastRenter.title")}
      />
    </section>
  );
}

function formatEndAt(value: string | null): string | null {
  if (!value) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleString();
}
