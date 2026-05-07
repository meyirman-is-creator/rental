"use client";

import Link from "next/link";
import Image from "next/image";
import { PiCaretRightBold, PiUserDuotone } from "react-icons/pi";
import { getImageUrl } from "@/shared/utils/imageUtils";
import styles from "./mechanic-profile-card.module.scss";

interface MechanicProfileCardProps {
  href: string;
  profileLabel: string;
  displayName: string;
  subtitle: string;
  initials: string;
  selfieUrl?: string | null;
}

export function MechanicProfileCard({
  href,
  profileLabel,
  displayName,
  subtitle,
  initials,
  selfieUrl,
}: MechanicProfileCardProps) {
  const src = getImageUrl(selfieUrl);
  return (
    <Link href={href} className={styles.card}>
      <span className={styles.avatar}>
        {src ? (
          <Image
            src={src}
            alt=""
            width={56}
            height={56}
            className={styles.avatarImg}
            unoptimized
            sizes="56px"
            decoding="async"
          />
        ) : initials ? (
          initials
        ) : (
          <PiUserDuotone size={28} aria-hidden />
        )}
      </span>
      <div className={styles.info}>
        <span className={styles.label}>{profileLabel}</span>
        <span className={styles.name}>{displayName}</span>
        <span className={styles.subtitle}>{subtitle}</span>
      </div>
      <PiCaretRightBold size={18} className={styles.chevron} aria-hidden />
    </Link>
  );
}
