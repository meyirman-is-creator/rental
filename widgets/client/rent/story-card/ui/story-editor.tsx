"use client";

import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Compass, ImageOff, RefreshCcw, RotateCcw } from "lucide-react";
import { SiInstagram, SiWhatsapp } from "@icons-pack/react-simple-icons";
import { useLocale, useTranslations } from "next-intl";
import type { Locale } from "@/i18n/config";
import {
  DEFAULT_WIDGET_PLACEMENTS,
  statsToCanvasData,
  type CompassStyleId,
  type StoryCanvasWidgetData,
  type WidgetKind,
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
import { useTheme } from "@/shared/lib/theme";
import { CompassEditorSheet } from "./compass-editor-sheet";
import { RouteEditorSheet } from "./route-editor-sheet";
import { LOGO_BG_CYCLE, type LogoBackground } from "./widgets/logo-widget";
import {
  STAT_CARD_BG_CYCLE,
  type StatCardBackground,
} from "./widgets/stat-card-widget";
import {
  HERO_SPEED_VARIANT_CYCLE,
  type HeroSpeedVariant,
} from "./widgets/hero-speed-widget";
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

// Дефолтные координаты (Алматы) на случай, когда гео недоступно: нужны,
// чтобы редактор компаса всегда открывался и юзер мог настроить внешний
// вид независимо от разрешений геолокации.
const FALLBACK_COORDS: [number, number] = [76.9286, 43.222];

export function StoryEditor({ api, rentalId }: Props) {
  const t = useTranslations("clientRentStorySticker");
  const locale = useLocale() as Locale;
  const router = useRouter();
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

  // Гео — существующий проектный хук. Отказ / загрузка не блокирует
   // рендер компаса: если координат нет, useCompassImage вызывается по
   // FALLBACK_COORDS (см. ниже), и карта появляется сразу.
  const { state: geoState } = useClientGeolocation(true);
  const coords = geoState.status === "ready" ? geoState.coords : null;

  const layout = useWidgetLayout(DEFAULT_WIDGET_PLACEMENTS);
  const compassPlacement = layout.findByKind("compass");
  const routePlacement = layout.findByKind("route");
  // Стиль карты компаса: если юзер вручную выбрал dark/light в шторке,
  // используем его выбор; иначе — тема сайта. streets/satellite больше
  // не поддерживаем на UI-уровне (в чипах остались только dark/light).
  const { resolved: themeResolved } = useTheme();
  const variantStyleId =
    compassPlacement?.variant === "dark" || compassPlacement?.variant === "light"
      ? (compassPlacement.variant as CompassStyleId)
      : null;
  const compassStyleId: CompassStyleId =
    variantStyleId ?? (themeResolved === "dark" ? "dark" : "light");
  // Если гео не готово, тянем карту по FALLBACK_COORDS — так компас с
   // картинкой появляется сразу, как только юзер добавил фото, и не ждёт
   // разрешения геолокации. Позже, когда coords приедут, useCompassImage
   // перезапросит с настоящей позицией. Отключаем только если компас
   // снят с канвы — экономим квоту mapbox.
  const [effectiveLon, effectiveLat] = coords ?? FALLBACK_COORDS;
  const compassEnabled = !!compassPlacement;

  const compassImg = useCompassImage({
    cacheKey: rentalId,
    lon: compassEnabled ? effectiveLon : NaN,
    lat: compassEnabled ? effectiveLat : NaN,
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
  const [routeEditorOpen, setRouteEditorOpen] = useState(false);

  const { state: headingState, request: requestHeading } = useDeviceHeading();
  const heading = headingState.status === "ready" ? headingState.heading : 0;

  // Stats с бэка (или мок). Виджеты route/distance/duration/... живут
  // отсюда. Провал запроса — не блокер, просто без соответствующих
  // виджетов. Хук сам крутит polling для partial-снимков; refresh
  // забираем сюда — будем вешать на кнопку «Обновить» и на pre-share
  // в следующем этапе (UX-polishing).
  const { state: statsState, refresh: _refreshStats } = useStoryStats(
    rentalId,
    locale,
  );
  const stats =
    statsState.status === "ready" || statsState.status === "stale"
      ? statsState.stats
      : null;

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
  // виджетов нет, но остальные виджеты остаются. Гео больше не блокирует
  // шэр — карта грузится по FALLBACK_COORDS сразу, coords апдейтит позже.
  const waitingForCompass =
    compassEnabled && compassImg.status === "loading";
  // "loading" — самый первый запрос; "polling" — сервер собирает snapshot.
  // Оба блокируют шэр, чтобы карточка не уехала пустой.
  const waitingForStats =
    statsState.status === "loading" || statsState.status === "polling";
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

  // Тап по виджету → циклим placement.variant. У логотипа отдельный
   // список фонов (тот же по составу), у stat-card'ов свой. Compass /
   // route / heroSpeed / specsRow на тап не реагируют — их фон не
   // редактируется.
  const onWidgetTap = useCallback(
    (id: string, kind: string) => {
      if (kind === "logo") {
        const current = (layout.findByKind("logo")?.variant ?? "none") as LogoBackground;
        const idx = LOGO_BG_CYCLE.indexOf(current);
        const next = LOGO_BG_CYCLE[(idx + 1) % LOGO_BG_CYCLE.length];
        layout.setVariant("logo", next);
        return;
      }
      if (kind === "heroSpeed") {
        // Циклим визуальный вариант спидометра: classic → digital → radial.
        const current = (layout.findByKind("heroSpeed")?.variant ??
          "classic") as HeroSpeedVariant;
        const idx = HERO_SPEED_VARIANT_CYCLE.indexOf(current);
        const next = HERO_SPEED_VARIANT_CYCLE[
          (idx + 1) % HERO_SPEED_VARIANT_CYCLE.length
        ];
        layout.setVariant("heroSpeed", next);
        return;
      }
      const STAT_KINDS = new Set([
        "distance",
        "duration",
        "avgSpeed",
        "weather",
      ]);
      if (STAT_KINDS.has(kind)) {
        // Каждый stat-card имеет собственный placement и variant. Ищем
        // конкретный виджет по kind — их per-kind singleton в лейауте.
        const placement = layout.widgets.find((w) => w.kind === kind);
        if (!placement) return;
        const current = (placement.variant ?? "none") as StatCardBackground;
        const idx = STAT_CARD_BG_CYCLE.indexOf(current);
        const next = STAT_CARD_BG_CYCLE[(idx + 1) % STAT_CARD_BG_CYCLE.length];
        layout.setVariant(kind as WidgetKind, next);
      }
    },
    [layout],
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
        <h1 className={styles.headerTitle}>{t("editor.headerTitle")}</h1>
        <div className={styles.headerRight}>
          <span className={styles.headerRightSpacer} aria-hidden />
        </div>
      </header>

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
            onWidgetTap={onWidgetTap}
            photoTransform={photoTx.transform}
          />
        )}
      </div>

      <WidgetChipBar
        data={canvasData}
        isPresent={layout.isPresent}
        onToggle={layout.toggle}
        compassPlacement={compassPlacement}
        onScaleCompass={layout.scale}
        // Редактор доступен всегда — если гео нет, откроется по fallback
        // координатам (см. FALLBACK_COORDS).
        onEditCompass={() => setCompassEditorOpen(true)}
        routePlacement={routePlacement}
        onScaleRoute={layout.scale}
        onEditRoute={() => setRouteEditorOpen(true)}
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

      <CompassEditorSheet
        open={compassEditorOpen}
        onClose={() => setCompassEditorOpen(false)}
        lon={coords?.[0] ?? FALLBACK_COORDS[0]}
        lat={coords?.[1] ?? FALLBACK_COORDS[1]}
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

      {canvasData.route && (
        <RouteEditorSheet
          open={routeEditorOpen}
          onClose={() => setRouteEditorOpen(false)}
          polyline={canvasData.route.polyline}
          initialSettings={routePlacement?.routeSettings ?? {}}
          accessToken={MAPBOX_TOKEN}
          onConfirm={(settings) => {
            layout.patchRouteSettings(settings);
            setRouteEditorOpen(false);
          }}
        />
      )}

      {input}
    </div>
  );
}
