"use client";

import { useTranslations } from "next-intl";
import { Phone, User as UserIcon, Wrench } from "lucide-react";
import { getImageUrl } from "@/shared/utils/imageUtils";
import styles from "./renter-mini.module.scss";

interface PersonLike {
  firstName: string | null;
  lastName: string | null;
  middleName?: string | null;
  phoneNumber: string | null;
  selfieUrl: string | null;
}

interface Props {
  person: PersonLike;
  variant: "current" | "last" | "inspector";
}

function fullName(p: PersonLike): string {
  const parts = [p.lastName, p.firstName, p.middleName].filter(
    (s): s is string => !!s && s.trim().length > 0,
  );
  return parts.join(" ").trim() || "—";
}

export function RenterMini({ person, variant }: Props) {
  const t = useTranslations("mechanicVehiclesList.card.renter");
  const name = fullName(person);
  const selfieSrc = getImageUrl(person.selfieUrl);

  const handleCall = (e: React.MouseEvent | React.KeyboardEvent) => {
    e.stopPropagation();
  };

  const labelKey =
    variant === "current" ? "current" : variant === "inspector" ? "inspector" : "last";

  const rootClass =
    variant === "current"
      ? styles.rootCurrent
      : variant === "inspector"
        ? styles.rootInspector
        : styles.rootLast;

  return (
    <div className={`${styles.root} ${rootClass}`}>
      <div className={styles.avatar} aria-hidden>
        {selfieSrc ? (
          <img src={selfieSrc} alt="" className={styles.avatarImg} />
        ) : variant === "inspector" ? (
          <Wrench size={16} strokeWidth={2.2} />
        ) : (
          <UserIcon size={18} strokeWidth={2.2} />
        )}
      </div>
      <div className={styles.text}>
        <span className={styles.label}>{t(labelKey)}</span>
        <span className={styles.name}>{name}</span>
      </div>
      {person.phoneNumber ? (
        <a
          href={`tel:${person.phoneNumber}`}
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
