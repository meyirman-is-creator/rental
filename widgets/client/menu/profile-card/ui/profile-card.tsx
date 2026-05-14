"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronRight, User as UserIcon } from "lucide-react";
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
            width={60}
            height={60}
            className={styles.avatar}
            unoptimized
            sizes="60px"
            decoding="async"
          />
        ) : (
          <span className={styles.avatarFallback}>
            {initials || <UserIcon size={26} strokeWidth={1.6} aria-hidden />}
          </span>
        )}
      </div>
      <div className={styles.info}>
        <span className={styles.label}>{profileLabel}</span>
        <span className={styles.name}>{displayName}</span>
        <span className={styles.subtitle}>{subtitle}</span>
      </div>
      <span className={styles.chevron} aria-hidden>
        <ChevronRight size={16} strokeWidth={1.8} />
      </span>
    </Link>
  );
}
