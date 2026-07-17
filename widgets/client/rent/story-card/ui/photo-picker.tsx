"use client";

import React from "react";
import { Camera, ImageIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import {
  useHiddenFileInput,
  type PhotoPickerApi,
} from "@/features/client/rent/story-card";
import styles from "./photo-picker.module.scss";

// Экран первого шага: снять фото или выбрать из галереи. Обе кнопки
// открывают один системный пикер — на телефоне юзер сам выберет "Камера
// / Файлы", на десктопе откроется файловый диалог.

interface Props {
  api: PhotoPickerApi;
}

export function PhotoPicker({ api }: Props) {
  const t = useTranslations("clientRentStorySticker");
  const { open, input } = useHiddenFileInput({ onFile: api.handleFile });

  return (
    <div className={styles.wrap}>
      <div className={styles.frame} aria-hidden>
        <div className={styles.frameInner}>
          <span className={styles.frameHint}>{t("photo.frameHint")}</span>
        </div>
      </div>

      <div className={styles.copy}>
        <h2 className={styles.title}>{t("photo.title")}</h2>
        <p className={styles.subtitle}>{t("photo.subtitle")}</p>
      </div>

      <div className={styles.actions}>
        <button
          type="button"
          className={styles.primary}
          onClick={open}
          disabled={api.pending}
        >
          <Camera size={20} strokeWidth={1.8} aria-hidden />
          <span>{t("photo.takePhoto")}</span>
        </button>

        <button
          type="button"
          className={styles.secondary}
          onClick={open}
          disabled={api.pending}
        >
          <ImageIcon size={20} strokeWidth={1.8} aria-hidden />
          <span>{t("photo.fromGallery")}</span>
        </button>
      </div>

      {api.error && <div className={styles.error}>{api.error}</div>}

      {input}
    </div>
  );
}
