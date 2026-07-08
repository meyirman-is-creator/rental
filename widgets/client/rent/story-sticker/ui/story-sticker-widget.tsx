"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { ArrowLeft } from "lucide-react";
import type { Locale } from "@/i18n/config";
import {
  DEFAULT_BACKGROUND_PRESET_ID,
  buildStoryShareUrl,
  getPresetById,
  getStoryStickerBlob,
  STORY_BACKGROUND_PRESETS,
} from "@/entities/client/rent/story-sticker";
import {
  useCompositeCanvas,
  useShareStory,
} from "@/features/client/rent/story-sticker";
import { BackgroundPicker } from "./background-picker";
import { StoryPreview } from "./story-preview";
import styles from "./story-sticker-widget.module.scss";

interface Props {
  rentalId: string;
}

export function StorySticker({ rentalId }: Props) {
  const t = useTranslations("clientRentStorySticker");
  const locale = useLocale() as Locale;
  const router = useRouter();

  const [presetId, setPresetId] = useState<string>(DEFAULT_BACKGROUND_PRESET_ID);
  const background =
    getPresetById(presetId) ?? STORY_BACKGROUND_PRESETS[0];

  const [stickerUrl, setStickerUrl] = useState<string | null>(null);
  const [stickerLoading, setStickerLoading] = useState<boolean>(true);
  const [stickerError, setStickerError] = useState<boolean>(false);
  const [reloadKey, setReloadKey] = useState<number>(0);

  // Загружаем стикер один раз (per rentalId+locale+reloadKey). Blob URL
  // явно чистим на unmount / повторную загрузку.
  useEffect(() => {
    const controller = new AbortController();
    let currentUrl: string | null = null;

    setStickerLoading(true);
    setStickerError(false);

    (async () => {
      try {
        const { objectUrl } = await getStoryStickerBlob({
          rentalId,
          locale,
          signal: controller.signal,
        });
        currentUrl = objectUrl;
        setStickerUrl(objectUrl);
        setStickerLoading(false);
      } catch (err) {
        if (controller.signal.aborted) return;
        setStickerError(true);
        setStickerLoading(false);
      }
    })();

    return () => {
      controller.abort();
      if (currentUrl) URL.revokeObjectURL(currentUrl);
    };
  }, [rentalId, locale, reloadKey]);

  const { compose } = useCompositeCanvas();
  const { share, pending, desktopFallback, resetDesktopFallback } =
    useShareStory();

  const stickerReady = !!stickerUrl && !stickerLoading && !stickerError;

  const [composing, setComposing] = useState(false);
  const composeAbortRef = useRef<boolean>(false);
  useEffect(() => () => { composeAbortRef.current = true; }, []);

  const desktopShareUrl = useMemo(() => buildStoryShareUrl(rentalId), [rentalId]);

  const onShare = useCallback(async () => {
    if (!stickerUrl || composing || pending) return;
    setComposing(true);
    try {
      const composite = await compose({ stickerUrl, background });
      if (composeAbortRef.current) return;
      await share({
        rentalId,
        backgroundPresetId: background.id,
        composite,
        desktopShareUrl,
        downloadFilename: t("share.downloadFilename"),
      });
    } catch {
      // ошибку в composite/share обработает useShareStory (surface=…, error)
      // и юзер увидит статус ниже.
    } finally {
      if (!composeAbortRef.current) setComposing(false);
    }
  }, [
    stickerUrl,
    composing,
    pending,
    compose,
    background,
    share,
    rentalId,
    desktopShareUrl,
    t,
  ]);

  return (
    <div className={styles.wrap}>
      <div className={styles.header}>
        <div className={styles.headerTop}>
          <button
            type="button"
            className={styles.backBtn}
            onClick={() => router.back()}
            aria-label={t("back")}
          >
            <ArrowLeft size={20} strokeWidth={1.8} aria-hidden />
          </button>
          <h1 className={styles.title}>{t("title")}</h1>
        </div>
        <p className={styles.subtitle}>{t("subtitle")}</p>
      </div>

      <StoryPreview
        background={background}
        stickerUrl={stickerUrl}
        loading={stickerLoading}
        error={stickerError}
        onRetry={() => setReloadKey((k) => k + 1)}
      />

      <BackgroundPicker value={presetId} onChange={setPresetId} />

      <button
        type="button"
        className={styles.cta}
        onClick={onShare}
        disabled={!stickerReady || composing || pending}
      >
        {stickerLoading || composing || pending
          ? t("share.preparing")
          : t("share.cta")}
      </button>

      {desktopFallback && (
        <section className={styles.fallback}>
          <p className={styles.fallbackHint}>{t("share.desktopHint")}</p>
          <div className={styles.fallbackActions}>
            <a
              className={styles.fallbackDownload}
              href={desktopFallback.downloadHref}
              download={desktopFallback.downloadFilename}
            >
              {t("share.download")}
            </a>
            <a
              className={styles.fallbackLink}
              href={desktopFallback.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              {desktopFallback.url}
            </a>
          </div>
          <button
            type="button"
            className={styles.fallbackClose}
            onClick={resetDesktopFallback}
          >
            {t("share.close")}
          </button>
        </section>
      )}
    </div>
  );
}
