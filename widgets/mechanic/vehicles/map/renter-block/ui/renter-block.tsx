"use client";

import { useTranslations } from "next-intl";
import { LuUser, LuClock, LuTimer } from "react-icons/lu";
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

interface Props {
  renter: FleetRenter;
  projection?: RentalProjection | null;
}

export function RenterBlock({ renter, projection }: Props) {
  const t = useTranslations("mechanicVehiclesFleet.renter");
  const fullName = formatRenterFullName(renter);
  const avatar = renter.selfieUrl ? getImageUrl(renter.selfieUrl) : null;
  const photoViewer = useMechanicPhotoViewer();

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
    <section className={styles.block} aria-label={t("title")}>
      <h3 className={styles.title}>{t("title")}</h3>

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
          {renter.tariff ? (
            <span className={styles.tariff}>
              {t("tariff")}: {renter.tariff}
            </span>
          ) : null}
        </div>
        <CallButton phoneNumber={renter.phoneNumber} />
      </div>

      {showEndBlock ? (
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

          <span className={styles.endHint}>{t("endWithBalance")}</span>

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

      {renter.photosAfter.length > 0 ? (
        <div>
          <p className={styles.photosTitle}>{t("photosAfter")}</p>
          <div className={styles.photosScroll}>
            {renter.photosAfter.map((url, i) => (
              <button
                key={`${url}-${i}`}
                type="button"
                className={styles.thumb}
                onClick={() =>
                  photoViewer.openPhoto(url, t("photosAfter"))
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
        url={photoViewer.viewer?.url ?? null}
        title={photoViewer.viewer?.title}
        onClose={photoViewer.closePhoto}
        closeAriaLabel={t("title")}
      />
    </section>
  );
}
