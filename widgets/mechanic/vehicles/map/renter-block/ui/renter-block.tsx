"use client";

import { useTranslations } from "next-intl";
import { LuUser } from "react-icons/lu";
import {
  formatRenterFullName,
  type FleetRenter,
} from "@/entities/mechanic/vehicle";
import { getImageUrl } from "@/shared/utils/imageUtils";
import { CallButton } from "@/features/mechanic/vehicles/map";
import styles from "./renter-block.module.scss";

interface Props {
  renter: FleetRenter;
}

export function RenterBlock({ renter }: Props) {
  const t = useTranslations("mechanicVehiclesFleet.renter");
  const fullName = formatRenterFullName(renter);
  const avatar = renter.selfieUrl ? getImageUrl(renter.selfieUrl) : null;

  return (
    <section className={styles.block} aria-label={t("title")}>
      <h3 className={styles.title}>{t("title")}</h3>

      <div className={styles.head}>
        <div className={styles.avatar}>
          {avatar ? (
            <img src={avatar} alt="" className={styles.avatarImg} />
          ) : (
            <LuUser size={22} aria-hidden />
          )}
        </div>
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

      {renter.photosAfter.length > 0 ? (
        <div>
          <p className={styles.photosTitle}>{t("photosAfter")}</p>
          <div className={styles.photosScroll}>
            {renter.photosAfter.map((url, i) => (
              <div key={`${url}-${i}`} className={styles.thumb}>
                <img
                  src={getImageUrl(url) ?? url}
                  alt=""
                  className={styles.thumbImg}
                />
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
}
