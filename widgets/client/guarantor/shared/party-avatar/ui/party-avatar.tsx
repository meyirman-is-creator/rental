"use client";

import React from "react";
import { getUserInitials } from "@/shared/lib/user-initials";
import styles from "./party-avatar.module.scss";

const PALETTE = [
  "#3A4A5E",
  "#5E4A3A",
  "#5E3A4A",
  "#3A5E4A",
  "#3A4A6E",
  "#5E3A3A",
  "#4A5E3A",
  "#4A3A5E",
];

function colorFor(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return PALETTE[hash % PALETTE.length];
}

interface PartyAvatarProps {
  firstName: string | null | undefined;
  lastName: string | null | undefined;
  /** Стабильный seed (id или phone) — чтобы цвет не «мигал». */
  seed: string;
  size?: number;
}

export function PartyAvatar({
  firstName,
  lastName,
  seed,
  size = 48,
}: PartyAvatarProps) {
  const initials = getUserInitials(firstName, lastName);
  const color = colorFor(seed);
  return (
    <div
      className={styles.avatar}
      style={{
        width: size,
        height: size,
        fontSize: size * 0.36,
        background: `linear-gradient(135deg, ${color}, ${color}aa)`,
      }}
      aria-hidden
    >
      {initials || "?"}
    </div>
  );
}
