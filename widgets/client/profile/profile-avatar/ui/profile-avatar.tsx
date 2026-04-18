"use client";

import React from "react";
import Image from "next/image";
import { MdEdit, MdPerson, MdVisibility } from "react-icons/md";
import type { User } from "@/entities/auth/me";
import { getUserInitials } from "@/shared/lib/user-initials";
import { getImageUrl } from "@/shared/utils/imageUtils";
import styles from "./profile-avatar.module.scss";

export interface ProfileAvatarProps {
  user: User;
  /** Если передан — показывается кнопка редактирования фото */
  onEditPhoto?: () => void;
  editPhotoAriaLabel?: string;
  /** Открыть селфи на весь экран */
  onOpenSelfie?: () => void;
  openPhotoAriaLabel?: string;
}

export function ProfileAvatar({
  user,
  onEditPhoto,
  editPhotoAriaLabel,
  onOpenSelfie,
  openPhotoAriaLabel,
}: ProfileAvatarProps) {
  const initials = getUserInitials(user.firstName, user.lastName);
  const selfieSrc = getImageUrl(user.selfieUrl);

  return (
    <div className={styles.avatarWrap}>
      <div
        className={`${styles.avatar} ${onEditPhoto || (user.selfieUrl && onOpenSelfie) ? styles.avatarWithOverlay : ""}`}
      >
        {selfieSrc ? (
          <Image
            src={selfieSrc}
            alt=""
            width={96}
            height={96}
            className={styles.avatarImg}
            unoptimized
            sizes="96px"
            decoding="async"
          />
        ) : (
          <span className={styles.avatarFallback}>
            {initials || <MdPerson size={36} aria-hidden />}
          </span>
        )}
        <span className={styles.avatarDot} aria-hidden />
        {user.selfieUrl && onOpenSelfie && (
          <button
            type="button"
            className={styles.avatarOpen}
            onClick={(e) => {
              e.stopPropagation();
              onOpenSelfie();
            }}
            aria-label={openPhotoAriaLabel ?? "Open photo"}
          >
            <MdVisibility size={16} aria-hidden />
          </button>
        )}
        {onEditPhoto && (
          <button
            type="button"
            className={styles.avatarEdit}
            onClick={onEditPhoto}
            aria-label={editPhotoAriaLabel ?? "Edit photo"}
          >
            <MdEdit size={14} />
          </button>
        )}
      </div>
    </div>
  );
}
