"use client";

import React from "react";
import { useTranslations } from "next-intl";
import type { StoryBackgroundPreset } from "@/entities/client/rent/story-sticker";
import styles from "./story-preview.module.scss";

interface Props {
  background: StoryBackgroundPreset;
  stickerUrl: string | null;
  loading: boolean;
  error: boolean;
  onRetry: () => void;
}

// Превью — визуальный CSS-скетч того же кадра, что уходит в JPEG через
// canvas. Используем aspect-ratio 9:16, чтобы пользователь видел, как
// стикер ляжет в реальной сториз. Финальный экспорт делает useCompositeCanvas,
// он поднимает картинку до 1080x1920 в JPEG q=0.9.
export function StoryPreview({
  background,
  stickerUrl,
  loading,
  error,
  onRetry,
}: Props) {
  const t = useTranslations("clientRentStorySticker");

  return (
    <div className={styles.frame}>
      <div className={styles.bg} style={{ background: background.css }} />

      {stickerUrl && !loading && !error && (
        <img
          className={styles.sticker}
          src={stickerUrl}
          alt=""
          aria-hidden
          draggable={false}
        />
      )}

      {loading && (
        <div className={styles.overlayCenter} role="status">
          <span>{t("loading")}</span>
        </div>
      )}

      {error && (
        <div className={`${styles.overlayCenter} ${styles.errorOverlay}`}>
          <span>{t("loadError")}</span>
          <button type="button" className={styles.retryBtn} onClick={onRetry}>
            {t("retry")}
          </button>
        </div>
      )}
    </div>
  );
}
