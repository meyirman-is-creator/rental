"use client";

import React from "react";
import { getUserInitials } from "@/shared/lib/user-initials";
import styles from "./party-avatar.module.scss";

/**
 * Палитра аватаров — приглушённые премиум-нейтрали с подмесом brand-orange.
 * Все цвета сочетаются с белым текстом и одинаково смотрятся в light/dark.
 */
const PALETTE = [
  "#2a2a2a", // near-black
  "#3a3a3a",
  "#4a4a4a",
  "#5a3a26", // warm brown-orange
  "#3a3a4a", // cool slate
  "#4a3a3a", // warm muted
  "#3a4a3a", // cool earth
  "#5e4015", // deep brand bronze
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
