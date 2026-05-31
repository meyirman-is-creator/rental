"use client";

import { useTranslations } from "next-intl";
import { Phone, User as UserIcon } from "lucide-react";
import type { FleetRenter } from "@/entities/mechanic/vehicle";
import { formatRenterFullName } from "@/entities/mechanic/vehicle";
import { getImageUrl } from "@/shared/utils/imageUtils";
import styles from "./renter-mini.module.scss";

interface Props {
  renter: FleetRenter;
  variant: "current" | "last";
}

export function RenterMini({ renter, variant }: Props) {
  const t = useTranslations("mechanicVehiclesList.card.renter");
  const fullName = formatRenterFullName(renter) || "—";
  const selfieSrc = getImageUrl(renter.selfieUrl);

  const handleCall = (e: React.MouseEvent | React.KeyboardEvent) => {
    e.stopPropagation();
  };

  return (
    <div
      className={`${styles.root} ${variant === "last" ? styles.rootLast : styles.rootCurrent}`}
    >
      <div className={styles.avatar} aria-hidden>
        {selfieSrc ? (
          <img src={selfieSrc} alt="" className={styles.avatarImg} />
        ) : (
          <UserIcon size={18} strokeWidth={2.2} />
        )}
      </div>
      <div className={styles.text}>
        <span className={styles.label}>
          {variant === "current" ? t("current") : t("last")}
        </span>
        <span className={styles.name}>{fullName}</span>
      </div>
      {renter.phoneNumber ? (
        <a
          href={`tel:${renter.phoneNumber}`}
          className={styles.callBtn}
          onClick={handleCall}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") handleCall(e);
          }}
          aria-label={t("callRenter")}
        >
          <Phone size={14} strokeWidth={2.4} aria-hidden />
        </a>
      ) : null}
    </div>
  );
}
