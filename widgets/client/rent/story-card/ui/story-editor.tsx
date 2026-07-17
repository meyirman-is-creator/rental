"use client";

import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Compass, ImageOff, RefreshCcw, RotateCcw } from "lucide-react";
import { SiInstagram, SiWhatsapp } from "@icons-pack/react-simple-icons";
import { useLocale, useTranslations } from "next-intl";
import type { Locale } from "@/i18n/config";
import {
  DEFAULT_WIDGET_PLACEMENTS,
  statsToCanvasData,
  type CompassStyleId,
  type StoryCanvasWidgetData,
} from "@/entities/client/rent/story-card";
import { buildStoryShareUrl } from "@/entities/client/rent/story-sticker";
import {
  useCompassImage,
  useDeviceHeading,
  useHiddenFileInput,
  usePhotoTransform,
  useRenderCard,
  useStoryStats,
  useWidgetLayout,
  type PhotoPickerApi,
} from "@/features/client/rent/story-card";
import {
  useShareStory,
  type ShareTarget,
} from "@/features/client/rent/story-sticker";
import { useClientGeolocation } from "@/shared/lib/geolocation";
import { CompassEditorSheet } from "./compass-editor-sheet";
import { StoryCanvas, type StoryCanvasLabels } from "./story-canvas";
import { WidgetChipBar } from "./widget-chip-bar";
import styles from "./story-editor.module.scss";

// Второй шаг: фото + виджеты + chip-bar + CTA. Данные для виджетов
// приходят из /rentals/{id}/story-stats (пока мок под флагом
// NEXT_PUBLIC_STORY_STATS_MOCK=1). Виджет без данных не рендерится и
// не показывается в chip-bar. Отказ гео / отсутствие stats — валидные
// ветки UX, ничего не падает.

interface Props {
  api: PhotoPickerApi;
  rentalId: string;
}

const MAPBOX_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN ?? "";

export function StoryEditor({ api, rentalId }: Props) {
  const t = useTranslations("clientRentStorySticker");
  const locale = useLocale() as Locale;
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const renderRef = useRef<HTMLDivElement | null>(null);
  const [previewWidth, setPreviewWidth] = useState<number>(0);
  const { open, input } = useHiddenFileInput({ onFile: api.handleFile });

  // Для pointer-delta usePhotoTransform реюзаем wrapRef — он охватывает
  // именно preview-канву (внутри max-width:380). Дополнительный ref
  // избыточен, а `display: contents` ломает getBoundingClientRect.
  const photoTx = usePhotoTransform({ canvasRef: wrapRef });

  useLayoutEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    setPreviewWidth(el.clientWidth);
  }, []);
  useEffect(() => {
    const el = wrapRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      setPreviewWidth(entry.contentRect.width);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Гео — существующий проектный хук. Если denied / unavailable, компас
  // просто отсутствует в списке доступных виджетов.
  const { state: geoState } = useClientGeolocation(true);
  const coords = geoState.status === "ready" ? geoState.coords : null;
  const geoPending = geoState.status === "loading";

  const layout = useWidgetLayout(DEFAULT_WIDGET_PLACEMENTS);
  const compassPlacement = layout.findByKind("compass");
  const compassStyleId = (compassPlacement?.variant ?? "dark") as CompassStyleId;
  // Не запрашиваем карту, если компас снят с канвы — экономим квоту mapbox.
  const compassEnabled = !!compassPlacement && !!coords;

  const compassImg = useCompassImage({
    cacheKey: rentalId,
    lon: compassEnabled ? coords![0] : NaN,
    lat: compassEnabled ? coords![1] : NaN,
    accessToken: MAPBOX_TOKEN,
    styleId: compassStyleId,
  });

  // Кастомный снимок из bottom-sheet — приоритет над auto-снимком.
  // Держим styleId рядом с data-URL: если юзер сменит стиль в chip-bar
  // после ручной правки, снимок перестанет совпадать → возвращаемся на auto.
  const [customCompass, setCustomCompass] = useState<{
    dataUrl: string;
    styleId: CompassStyleId;
  } | null>(null);
  const [compassEditorOpen, setCompassEditorOpen] = useState(false);

  const { state: headingState, request: requestHeading } = useDeviceHeading();
  const heading = headingState.status === "ready" ? headingState.heading : 0;

  // Stats с бэка (или мок). Виджеты route/distance/duration/... живут
  // отсюда. Провал запроса — не блокер, просто без соответствующих
  // виджетов.
  const statsState = useStoryStats(rentalId, locale);
  const stats = statsState.status === "ready" ? statsState.stats : null;

  // Собираем canvasData: компас — из mapbox+heading; остальные — из stats.
  const compassSettings = compassPlacement?.compassSettings;
  const canvasData: StoryCanvasWidgetData = useMemo(() => {
    const base = statsToCanvasData(stats);
    // Приоритет: если юзер вручную сделал снимок в editor'е и его стиль
    // совпадает с текущим variant, используем именно его. Иначе — авто.
    if (customCompass && customCompass.styleId === compassStyleId) {
      base.compass = {
        dataUrl: customCompass.dataUrl,
        heading,
        settings: compassSettings,
      };
    } else if (compassImg.status === "ready") {
      base.compass = {
        dataUrl: compassImg.dataUrl,
        heading,
        settings: compassSettings,
      };
    }
    return base;
  }, [stats, compassImg, heading, customCompass, compassStyleId, compassSettings]);

  // Лейблы для «глупых» виджетов — прокидываем сверху, чтобы виджеты не
  // тянули useTranslations и оставались чисто презентационными.
  const labels: StoryCanvasLabels = useMemo(
    () => ({
      distance: t("widget.distance"),
      duration: t("widget.duration"),
      avgSpeed: t("widget.avgSpeed"),
      weather: t("widget.weather"),
      speedUnit: t("widget.speedUnit"),
      topPrefix: t("widget.topPrefix"),
      specs: {
        vehicle: t("widget.specs.vehicle"),
        engine: t("widget.specs.engine"),
        power: t("widget.specs.power"),
        zeroToHundred: t("widget.specs.zeroToHundred"),
      },
    }),
    [t],
  );

  const { render } = useRenderCard({ renderRef });
  const { share, pending, desktopFallback, resetDesktopFallback } = useShareStory();
  const [composing, setComposing] = useState(false);
  const composeAbortRef = useRef(false);
  useEffect(
    () => () => {
      composeAbortRef.current = true;
    },
    [],
  );

  // Ждём компас и stats, иначе в Stories может уехать неполная карточка.
  // Ошибка mapbox / отказ гео / ошибка stats — не блокируют: тогда просто
  // виджетов нет, но остальные виджеты остаются.
  const waitingForCompass =
    compassEnabled &&
    (geoPending || compassImg.status === "loading");
  const waitingForStats = statsState.status === "loading";
  const canShare =
    !!api.photo &&
    !api.pending &&
    !composing &&
    !pending &&
    !waitingForCompass &&
    !waitingForStats;
  const showEnableCompass = headingState.status === "needs-permission";

  const shareTo = useCallback(
    async (target: ShareTarget) => {
      if (!canShare) return;
      setComposing(true);
      try {
        const composite = await render();
        if (composeAbortRef.current) return;
        await share({
          rentalId,
          // backgroundPresetId — часть контракта useShareStory (аналитика).
          // Для новой фичи фон = фото юзера, кладём осмысленный лейбл.
          backgroundPresetId: "photo",
          composite,
          desktopShareUrl: buildStoryShareUrl(rentalId),
          downloadFilename: t("share.downloadFilename"),
          target,
        });
      } catch (err) {
        console.error("[story-card] render/share failed", err);
      } finally {
        if (!composeAbortRef.current) setComposing(false);
      }
    },
    [canShare, render, share, rentalId, t],
  );

  const shareBusy = composing || pending;
  const shareStatusLabel = shareBusy
    ? t("share.preparing")
    : waitingForCompass
      ? t("share.waitingCompass")
      : waitingForStats
        ? t("share.waitingStats")
        : null;

  return (
    <div className={styles.wrap}>
      <div className={styles.canvasWrap} ref={wrapRef}>
        {previewWidth > 0 && (
          <StoryCanvas
            mode="preview"
            photo={api.photo}
            widgets={layout.widgets}
            data={canvasData}
            labels={labels}
            previewWidth={previewWidth}
            onWidgetMove={layout.move}
            onWidgetScale={layout.scale}
            photoTransform={photoTx.transform}
            photoInteractive={{
              onPointerDown: photoTx.onPointerDown,
              onPointerMove: photoTx.onPointerMove,
              onPointerUp: photoTx.onPointerUp,
            }}
          />
        )}
      </div>

      <WidgetChipBar
        data={canvasData}
        isPresent={layout.isPresent}
        onToggle={layout.toggle}
        compassVariant={compassPlacement?.variant}
        onSetCompassVariant={(styleId) => layout.setVariant("compass", styleId)}
        onEditCompass={
          coords ? () => setCompassEditorOpen(true) : undefined
        }
      />

      {showEnableCompass && (
        <button
          type="button"
          className={styles.hint}
          onClick={() => {
            void requestHeading();
          }}
        >
          <Compass size={16} strokeWidth={1.8} aria-hidden />
          <span>{t("editor.enableCompass")}</span>
        </button>
      )}

      <div className={styles.controls}>
        {/* Компактный toolbar редактирования — иконка + мелкая подпись
            в столбик. Три равных квадратных таба на всю ширину. */}
        <div className={styles.toolbar}>
          <button
            type="button"
            className={styles.toolBtn}
            onClick={open}
            disabled={api.pending || shareBusy}
          >
            <RefreshCcw size={18} strokeWidth={1.8} aria-hidden />
            <span>{t("editor.retake")}</span>
          </button>

          <button
            type="button"
            className={styles.toolBtn}
            onClick={layout.reset}
            disabled={shareBusy}
          >
            <RotateCcw size={18} strokeWidth={1.8} aria-hidden />
            <span>{t("editor.resetLayout")}</span>
          </button>

          <button
            type="button"
            className={styles.toolBtn}
            onClick={photoTx.reset}
            disabled={shareBusy}
          >
            <ImageOff size={18} strokeWidth={1.8} aria-hidden />
            <span>{t("editor.resetPhoto")}</span>
          </button>
        </div>

        {shareStatusLabel && (
          <div className={styles.shareStatus} role="status">
            {shareStatusLabel}
          </div>
        )}

        {/* Горизонтальный слайдер круглых брендовых кнопок шеринга. На
            узких экранах — скролл, на широких — центрируется. Подпись
            под каждой кнопкой в две строки (12px, wrap). */}
        <div className={styles.shareRow}>
          <button
            type="button"
            className={styles.shareTile}
            data-brand="instagram"
            disabled={!canShare}
            onClick={() => void shareTo("instagram_stories")}
          >
            <span className={styles.shareCircle}>
              <SiInstagram size={26} aria-hidden />
            </span>
            <span className={styles.shareTileLabel}>
              {t("share.targets.igStories")}
            </span>
          </button>

          <button
            type="button"
            className={styles.shareTile}
            data-brand="instagram"
            disabled={!canShare}
            onClick={() => void shareTo("instagram_post")}
          >
            <span className={styles.shareCircle}>
              <SiInstagram size={26} aria-hidden />
            </span>
            <span className={styles.shareTileLabel}>
              {t("share.targets.igPost")}
            </span>
          </button>

          <button
            type="button"
            className={styles.shareTile}
            data-brand="instagram"
            disabled={!canShare}
            onClick={() => void shareTo("instagram_reels")}
          >
            <span className={styles.shareCircle}>
              <SiInstagram size={26} aria-hidden />
            </span>
            <span className={styles.shareTileLabel}>
              {t("share.targets.igReels")}
            </span>
          </button>

          <button
            type="button"
            className={styles.shareTile}
            data-brand="whatsapp"
            disabled={!canShare}
            onClick={() => void shareTo("whatsapp_status")}
          >
            <span className={styles.shareCircle}>
              <SiWhatsapp size={26} aria-hidden />
            </span>
            <span className={styles.shareTileLabel}>
              {t("share.targets.waStatus")}
            </span>
          </button>
        </div>
      </div>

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

      {api.photo && (
        <StoryCanvas
          mode="render"
          photo={api.photo}
          widgets={layout.widgets}
          data={canvasData}
          labels={labels}
          renderRef={renderRef}
          photoTransform={photoTx.transform}
        />
      )}

      {coords && (
        <CompassEditorSheet
          open={compassEditorOpen}
          onClose={() => setCompassEditorOpen(false)}
          lon={coords[0]}
          lat={coords[1]}
          initialStyleId={compassStyleId}
          initialSettings={compassSettings ?? {}}
          accessToken={MAPBOX_TOKEN}
          onConfirm={({ dataUrl, styleId, settings }) => {
            setCustomCompass({ dataUrl, styleId });
            layout.setVariant("compass", styleId);
            layout.patchCompassSettings(settings);
            setCompassEditorOpen(false);
          }}
        />
      )}

      {input}
    </div>
  );
}
