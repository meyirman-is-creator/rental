"use client";

import React from "react";
import { MdArrowBack } from "react-icons/md";
import styles from "./profile-header.module.scss";

export interface ProfileHeaderProps {
  title: string;
  onBack: () => void;
  backAriaLabel: string;
}

export function ProfileHeader({ title, onBack, backAriaLabel }: ProfileHeaderProps) {
  return (
    <div className={styles.header}>
      <button
        type="button"
        className={styles.backBtn}
        onClick={onBack}
        aria-label={backAriaLabel}
      >
        <MdArrowBack size={22} />
      </button>
      <h1 className={styles.title}>{title}</h1>
      <span className={styles.headerSpacer} aria-hidden />
    </div>
  );
}
