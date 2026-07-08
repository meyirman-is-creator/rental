"use client";

import React from "react";
import { useTranslations } from "next-intl";
import {
  STORY_BACKGROUND_PRESETS,
  type StoryBackgroundPreset,
} from "@/entities/client/rent/story-sticker";
import styles from "./background-picker.module.scss";

interface Props {
  value: string;
  onChange: (id: string) => void;
}

export function BackgroundPicker({ value, onChange }: Props) {
  const t = useTranslations("clientRentStorySticker");

  return (
    <div className={styles.picker} role="radiogroup" aria-label={t("background.title")}>
      <div className={styles.title}>{t("background.title")}</div>
      <div className={styles.grid}>
        {STORY_BACKGROUND_PRESETS.map((preset) => (
          <BackgroundTile
            key={preset.id}
            preset={preset}
            active={preset.id === value}
            onSelect={() => onChange(preset.id)}
            label={t(preset.labelKey)}
          />
        ))}
      </div>
    </div>
  );
}

function BackgroundTile({
  preset,
  active,
  onSelect,
  label,
}: {
  preset: StoryBackgroundPreset;
  active: boolean;
  onSelect: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      aria-label={label}
      title={label}
      className={styles.tile}
      data-active={active ? "true" : "false"}
      onClick={onSelect}
      style={{ background: preset.css }}
    >
      <span className={styles.tileLabel}>{label}</span>
    </button>
  );
}
