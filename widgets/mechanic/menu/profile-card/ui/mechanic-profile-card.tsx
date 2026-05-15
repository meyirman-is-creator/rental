"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ChevronRight, User as UserIcon } from "lucide-react";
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
      <div className={styles.avatarWrap}>
        {src ? (
          <Image
            src={src}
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
