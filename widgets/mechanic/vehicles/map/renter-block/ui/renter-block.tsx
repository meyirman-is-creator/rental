"use client";

import { useTranslations } from "next-intl";
import { LuUser, LuClock, LuTimer, LuPlay, LuTag } from "react-icons/lu";
import {
  formatDeadlineTime,
  formatRenterFullName,
  type FleetRenter,
  type RentalProjection,
} from "@/entities/mechanic/vehicle";
import { getImageUrl } from "@/shared/utils/imageUtils";
import { CallButton } from "@/features/mechanic/vehicles/map";
import {
  MechanicPhotoViewer,
  useMechanicPhotoViewer,
} from "@/features/mechanic/profile";
import styles from "./renter-block.module.scss";

type TariffKey = "minutes" | "hours" | "days";

function normalizeTariff(raw: string | null): TariffKey | null {
  if (!raw) return null;
  const v = raw.toLowerCase();
  if (v.startsWith("minute")) return "minutes";
  if (v.startsWith("hour")) return "hours";
  if (v.startsWith("day")) return "days";
  return null;
}

interface Props {
  renter: FleetRenter;
  projection?: RentalProjection | null;
  /** "owner" — машина у владельца: показываем только «head» блока. */
  variant?: "renter" | "owner";
}

export function RenterBlock({ renter, projection, variant = "renter" }: Props) {
  const t = useTranslations("mechanicVehiclesFleet.renter");
  const tOwner = useTranslations("mechanicVehiclesFleet.owner");
  const isOwner = variant === "owner";
  const title = isOwner ? tOwner("title") : t("title");
  const fullName = formatRenterFullName(renter);
  const avatar = renter.selfieUrl ? getImageUrl(renter.selfieUrl) : null;
  const photoViewer = useMechanicPhotoViewer();
  const tariffKey = normalizeTariff(renter.tariff);
  const tariffLabel = tariffKey ? t(`tariffType.${tariffKey}`) : renter.tariff;
  const startTime = renter.startTime ? formatDeadlineTime(renter.startTime) : null;

  // Главное число — реальное время окончания аренды с учётом баланса.
  // packageEnd (по тарифу) показываем только если он отличается от
  // фактического — иначе дублировать смысла нет. Минуты сознательно НЕ
  // показываем: механику нужно «в котором часу освободится», а не «сколько
  // ещё»; первое не устаревает между обновлениями списка.
  const effectiveEnd = projection
    ? formatDeadlineTime(projection.effectiveRentalEndAt)
    : null;
  const packageEnd = projection
    ? formatDeadlineTime(projection.packageEndAt)
    : null;
  const showPackageRow = !!packageEnd && packageEnd !== effectiveEnd;
  const showEndBlock = !!projection && (!!effectiveEnd || showPackageRow);

  return (
    <section className={styles.block} aria-label={title}>
      <h3 className={styles.title}>{title}</h3>

      <div className={styles.head}>
        {avatar ? (
          <button
            type="button"
            className={styles.avatarBtn}
            onClick={() =>
              photoViewer.openPhoto(
                renter.selfieUrl ?? "",
                fullName || title,
              )
            }
            aria-label={`${title}${fullName ? ` — ${fullName}` : ""}`}
          >
            <img src={avatar} alt="" className={styles.avatarImg} />
            <span className={styles.avatarZoomHint} aria-hidden>
              ⤢
            </span>
          </button>
        ) : (
          <div className={styles.avatar}>
            <LuUser size={22} aria-hidden />
          </div>
        )}
        <div className={styles.info}>
          <span className={styles.name}>{fullName || "—"}</span>
        </div>
        <CallButton phoneNumber={renter.phoneNumber} />
      </div>

      {!isOwner && (showEndBlock || startTime || tariffLabel) ? (
        <div className={styles.endBlock}>
          <div className={styles.endHeader}>
            <span className={styles.endTitle}>{t("endTitle")}</span>
            {projection?.inOvertime ? (
              <span className={styles.overtimePill}>{t("overtime")}</span>
            ) : null}
          </div>

          {effectiveEnd ? (
            <div className={styles.endTimeRow}>
              <span className={styles.endIcon} aria-hidden>
                <LuClock size={18} />
              </span>
              <span className={styles.endTime}>
                {projection?.approximate ? "~" : ""}
                {effectiveEnd}
              </span>
            </div>
          ) : null}

          {effectiveEnd ? (
            <span className={styles.endHint}>{t("endWithBalance")}</span>
          ) : null}

          {startTime ? (
            <div className={styles.row}>
              <span className={styles.rowLabel}>
                <LuPlay size={14} aria-hidden /> {t("startTitle")}
              </span>
              <span className={styles.rowValue}>{startTime}</span>
            </div>
          ) : null}

          {tariffLabel ? (
            <div className={styles.row}>
              <span className={styles.rowLabel}>
                <LuTag size={14} aria-hidden /> {t("tariff")}
              </span>
              <span className={styles.rowValue}>{tariffLabel}</span>
            </div>
          ) : null}

          {showPackageRow ? (
            <div className={styles.row}>
              <span className={styles.rowLabel}>
                <LuTimer size={14} aria-hidden /> {t("packageEnd")}
              </span>
              <span className={styles.rowValue}>{packageEnd}</span>
            </div>
          ) : null}
        </div>
      ) : null}

      {!isOwner && renter.photosBefore.length > 0 ? (
        <div>
          <p className={styles.photosTitle}>{t("photosBefore")}</p>
          <div className={styles.photosScroll}>
            {renter.photosBefore.map((url, i) => (
              <button
                key={`before-${url}-${i}`}
                type="button"
                className={styles.thumb}
                onClick={() =>
                  photoViewer.openPhotos(
                    renter.photosBefore,
                    i,
                    t("photosBefore"),
                  )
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

      {!isOwner && renter.photosAfter.length > 0 ? (
        <div>
          <p className={styles.photosTitle}>{t("photosAfter")}</p>
          <div className={styles.photosScroll}>
            {renter.photosAfter.map((url, i) => (
              <button
                key={`${url}-${i}`}
                type="button"
                className={styles.thumb}
                onClick={() =>
                  photoViewer.openPhotos(
                    renter.photosAfter,
                    i,
                    t("photosAfter"),
                  )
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
        closeAriaLabel={title}
      />
    </section>
  );
}
