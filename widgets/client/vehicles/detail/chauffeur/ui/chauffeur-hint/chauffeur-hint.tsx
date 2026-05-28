"use client";

import React from "react";
import { MdInfoOutline } from "react-icons/md";
import styles from "./chauffeur-hint.module.scss";

type Props = { text: string };

export function ChauffeurHint({ text }: Props) {
  if (!text) return null;
  return (
    <p className={styles.chauffeurHintText}>
      <MdInfoOutline size={18} aria-hidden />
      <span>{text}</span>
    </p>
  );
}
