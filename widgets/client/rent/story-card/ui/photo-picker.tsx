"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Camera, ImageIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import {
  useHiddenFileInput,
  type PhotoPickerApi,
} from "@/features/client/rent/story-card";
import styles from "./photo-picker.module.scss";

// Экран первого шага: снять фото или выбрать из галереи. Обе кнопки
// открывают один системный пикер — на телефоне юзер сам выберет "Камера
// / Файлы", на десктопе откроется файловый диалог.
//
// Header внутри `.wrap` (кнопка назад + мотивирующий заголовок) идёт от
// того, что общий client-app-header на этой странице скрыт (см.
// isRentOverview в app/client/layout.tsx). Отдельный локальный header
// внутри виджета — единственный способ вернуть навигацию назад и
// подсказать юзеру, зачем он тут.

interface Props {
  api: PhotoPickerApi;
}

export function PhotoPicker({ api }: Props) {
  const t = useTranslations("clientRentStorySticker");
  const router = useRouter();
  const { open, input } = useHiddenFileInput({ onFile: api.handleFile });

  return (
    <div className={styles.wrap}>
      <header className={styles.header}>
        <div className={styles.headerLeft}>
          <button
            type="button"
            className={styles.headerIconBtn}
            onClick={() => router.back()}
            aria-label={t("back")}
          >
            <ArrowLeft size={20} strokeWidth={1.8} aria-hidden />
          </button>
        </div>
        <h1 className={styles.headerTitle}>{t("photo.headerTitle")}</h1>
        {/* Симметричный слот справа — чтобы заголовок оставался
            визуально центрированным как на /client/wallet. */}
        <div className={styles.headerRight}>
          <span className={styles.headerRightSpacer} aria-hidden />
        </div>
      </header>

      <div className={styles.frame} aria-hidden>
        <div className={styles.frameInner}>
          <span className={styles.frameHint}>{t("photo.frameHint")}</span>
        </div>
      </div>

      <div className={styles.copy}>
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
