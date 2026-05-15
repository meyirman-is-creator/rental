"use client";

import React from "react";
import Image from "next/image";
import { Eye, User as UserIcon, Wrench } from "lucide-react";
import { getImageUrl } from "@/shared/utils/imageUtils";
import styles from "./mechanic-profile-avatar.module.scss";

interface MechanicProfileAvatarProps {
  selfieUrl: string | null;
  fullName: string | null;
  phoneNumber: string | null;
  email: string | null;
  rating: number | null;
  documentsVerified: boolean;
  onOpenSelfie?: () => void;
  openPhotoAriaLabel?: string;
}

function getInitials(fullName: string | null): string {
  if (!fullName) return "";
  const parts = fullName.trim().split(/\s+/);
  const first = parts[0]?.[0] ?? "";
  const second = parts[1]?.[0] ?? "";
  return `${first}${second}`.toUpperCase();
}

export function MechanicProfileAvatar({
  selfieUrl,
  fullName,
  phoneNumber,
  email,
  rating,
  documentsVerified,
  onOpenSelfie,
  openPhotoAriaLabel,
}: MechanicProfileAvatarProps) {
  const src = getImageUrl(selfieUrl);
  const initials = getInitials(fullName);
  const subtitle = phoneNumber || email || "";

  return (
    <section className={styles.hero}>
      <div className={styles.heroOverlay} aria-hidden />
      <div className={styles.heroContent}>
        <div className={styles.avatarWrap}>
          <div className={styles.avatar}>
            {src ? (
              <Image
                src={src}
                alt=""
                width={120}
                height={120}
                className={styles.avatarImg}
                unoptimized
                sizes="120px"
                decoding="async"
              />
            ) : initials ? (
              <span className={styles.avatarInitials}>{initials}</span>
            ) : (
              <UserIcon size={40} strokeWidth={1.5} aria-hidden />
            )}

            {selfieUrl && onOpenSelfie ? (
              <button
                type="button"
                className={styles.avatarOpen}
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenSelfie();
                }}
                aria-label={openPhotoAriaLabel ?? "Open photo"}
              >
                <Eye size={14} strokeWidth={1.9} aria-hidden />
              </button>
            ) : null}
          </div>
          <span
            className={`${styles.verifiedBadge} ${documentsVerified ? styles.verifiedBadgeOn : styles.verifiedBadgeOff}`}
            aria-hidden
          >
            <Wrench size={11} strokeWidth={2.4} />
          </span>
        </div>

        <h2 className={styles.name}>
          {fullName || "—"}
        </h2>
        {subtitle ? (
          <p className={styles.subtitle}>{subtitle}</p>
        ) : null}

        {rating != null ? (
          <div className={styles.ratingPill}>
            <span className={styles.ratingValue}>
              {rating.toFixed(1)}
            </span>
            <span className={styles.ratingStar} aria-hidden>
              ★
            </span>
          </div>
        ) : null}
      </div>
    </section>
  );
}
