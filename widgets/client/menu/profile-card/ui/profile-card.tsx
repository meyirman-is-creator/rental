"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { MdChevronRight, MdPerson } from "react-icons/md";
import { getImageUrl } from "@/shared/utils/imageUtils";
import styles from "./profile-card.module.scss";

export function MenuProfileCard({
  href,
  profileLabel,
  displayName,
  subtitle,
  initials,
  selfieUrl,
}: {
  href: string;
  profileLabel: string;
  displayName: string;
  subtitle: string;
  initials: string;
  selfieUrl?: string | null;
}) {
  const selfieSrc = getImageUrl(selfieUrl);
  return (
    <Link href={href} className={styles.card}>
      <div className={styles.avatarWrap}>
        {selfieSrc ? (
          <Image
            src={selfieSrc}
            alt=""
            width={56}
            height={56}
            className={styles.avatar}
            unoptimized
            sizes="56px"
            decoding="async"
          />
        ) : (
          <span className={styles.avatarFallback}>
            {initials || <MdPerson size={26} aria-hidden />}
          </span>
        )}
      </div>
      <div className={styles.info}>
        <span className={styles.label}>{profileLabel}</span>
        <span className={styles.name}>{displayName}</span>
        <span className={styles.subtitle}>{subtitle}</span>
      </div>
      <MdChevronRight size={22} className={styles.chevron} aria-hidden />
    </Link>
  );
}
