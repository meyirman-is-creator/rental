"use client";

import { useMemo, useRef, useState, type ChangeEvent } from "react";
import Image from "next/image";
import { Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";
import type {
  InspectionState,
  PhotoPhase,
} from "@/entities/mechanic/inspection/flow";
import { useUploadStep } from "@/features/mechanic/inspection/flow/photos/hooks/use-upload-step";
import {
  StepFooter,
  type StepFooterProgress,
} from "@/widgets/mechanic/inspection/flow/step-footer/ui/step-footer";
import { StencilOverlay } from "@/shared/ui/stencil-overlay";
import {
  PhotoViewer,
  type PhotoViewerItem,
} from "@/widgets/mechanic/inspection/flow/my-photos";
import { RetryImage } from "@/shared/ui/retry-image";
import { getImageUrl } from "@/shared/utils/imageUtils";
import styles from "./selfie-step.module.scss";

interface Props {
  state: InspectionState;
  phase: PhotoPhase;
  title: string;
  description: string;
  onContinue: () => void;
  onUploadDone: () => void;
  progress: StepFooterProgress | null;
  /** Все URL-ы фото механика этой фазы (overview).
   * Шаг сам фильтрует selfie. */
  photos: string[];
}

// Селфи-шаг (`before`/`after`). Один кадр, превью после съёмки,
// явная кнопка «Переснять». На «Далее» лок снимается — степпер уезжает
// дальше. До этого `onUploadDone()` фиксирует UI-позицию, чтобы бэк
// со свежим next_step не утаскивал нас вперёд.
export function SelfieStep({
  state,
  phase,
  title,
  description,
  onContinue,
  onUploadDone,
  progress,
  photos,
}: Props) {
  const tFlow = useTranslations("mechanicInspectionFlow");
  const tPhoto = useTranslations("mechanicInspectionFlow.photo");

  const key = phase === "before" ? "before_selfie" : "after_selfie";
  const entry = state.checklist[key];
  const have = entry.have;
  const need = entry.need;
  const ok = entry.ok;

  const {
    captureAndUpload,
    reshootSelfie,
    uploadPicked,
    pending,
    error,
    activeStencil,
    lastPreviewUrl,
  } = useUploadStep({
    rentalId: state.rental_id,
    phase,
    category: "selfie",
    remaining: Math.max(0, need - have),
    photoTitle: title,
    onUploadDone,
  });

  // URL селфи с бэка (если уже выгружено). Резолвим через getImageUrl,
  // чтобы absolute / relative оба прошли. Если бэк ещё не отдал —
  // используем локальный blob `lastPreviewUrl`.
  const backendSelfieUrl = useMemo(() => {
    const raw = photos.find((p) =>
      p.replace(/\\/g, "/").includes(`/mechanic/${phase}/selfie/`),
    );
    return raw ? getImageUrl(raw) : null;
  }, [photos, phase]);
  const displayUrl = lastPreviewUrl ?? backendSelfieUrl;

  // Фуллскрин-вьювер по тапу на превью. Один кадр, тот же компонент,
  // что и в exterior/MyPhotosPanel — никаких локальных копий.
  const [viewerOpen, setViewerOpen] = useState(false);
  const viewerItems: PhotoViewerItem[] = displayUrl
    ? [{ url: displayUrl, label: title }]
    : [];

  // Скрытый input — фолбэк, когда нативка недоступна или упала.
  const fallbackInputRef = useRef<HTMLInputElement>(null);
  const overwriteRef = useRef(false);

  const openFallbackInput = (overwriteSelfie: boolean) => {
    overwriteRef.current = overwriteSelfie;
    fallbackInputRef.current?.click();
  };

  const handleCapture = async () => {
    const r = await captureAndUpload();
    if (!r) return;
    if (r.kind === "fallback") openFallbackInput(false);
  };

  const handleReshoot = async () => {
    const r = await reshootSelfie();
    if (!r) return;
    if (r.kind === "fallback") openFallbackInput(r.overwriteSelfie ?? true);
  };

  const handleFallbackChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (!picked.length) return;
    await uploadPicked(picked, overwriteRef.current);
    overwriteRef.current = false;
  };

  // Показываем превью, если фото уже снято (локально, в overview, или
  // в чеклисте отмечено как загруженное).
  const showPreview = have > 0 || !!displayUrl;

  return (
    <div className={styles.wrap} data-scroll-container>
      <div className={styles.body}>
        {/* title/desc теперь рендерятся в page-header (inspection-flow),
            рядом с кнопкой «Назад» — не дублируем здесь. */}

        {showPreview ? (
          <div className={styles.preview}>
            <button
              type="button"
              className={styles.previewFrame}
              onClick={() => displayUrl && setViewerOpen(true)}
              disabled={!displayUrl}
              aria-label={title}
            >
              {displayUrl ? (
                <RetryImage
                  src={displayUrl}
                  className={styles.previewImg}
                />
              ) : (
                // После reload blob потерян, бэк ещё не отдал URL.
                <div className={styles.previewPlaceholder}>
                  <span>{tPhoto("alreadyUploaded")}</span>
                </div>
              )}
            </button>
            <p className={styles.previewHint}>
              {tPhoto("reviewSelfieHint")}
            </p>
            <button
              type="button"
              className={styles.reshootBtn}
              onClick={() => void handleReshoot()}
              disabled={pending}
              aria-busy={pending || undefined}
            >
              {pending ? (
                <Loader2
                  size={18}
                  strokeWidth={2.5}
                  aria-hidden
                  className={styles.spin}
                />
              ) : (
                tPhoto("reshootSelfie")
              )}
            </button>
          </div>
        ) : (
          <>
            <div className={styles.illustration}>
              <Image
                src="/pipeline/selfie_example.png"
                alt=""
                width={240}
                height={240}
                priority
                className={styles.illustrationImg}
              />
            </div>

            {/* Tip-card с инструкцией под иллюстрацией: «как в профиле +
                чтобы хорошо было видно автомобиль». */}
            <p className={styles.tip}>{tPhoto("selfieTip")}</p>

            <button
              type="button"
              className={styles.captureBtn}
              onClick={() => void handleCapture()}
              disabled={pending}
              aria-busy={pending || undefined}
            >
              {pending ? (
                <Loader2
                  size={20}
                  strokeWidth={2.5}
                  aria-hidden
                  className={styles.spin}
                />
              ) : (
                tPhoto("capture")
              )}
            </button>
          </>
        )}
      </div>

      <StepFooter
        primaryLabel={tFlow("next")}
        onPrimary={onContinue}
        primaryDisabled={!ok}
        progress={progress ?? undefined}
        hint={error ? <span className={styles.err}>{error}</span> : null}
      />

      {/* Принимаем популярные форматы фото явно: JPEG/JPG, PNG, WebP,
          HEIC/HEIF (дефолтный формат iOS-камеры), AVIF, GIF, BMP.
          `image/*` оставляем фоллбеком — некоторые Android-обёртки
          возвращают неизвестный MIME, но расширение совпадает. */}
      <input
        ref={fallbackInputRef}
        type="file"
        accept="image/jpeg,image/jpg,image/pjpeg,image/png,image/webp,image/heic,image/heif,image/heic-sequence,image/heif-sequence,image/avif,image/gif,image/bmp,.jpg,.jpeg,.png,.webp,.heic,.heif,.avif,.gif,.bmp,image/*"
        capture="user"
        className={styles.hiddenInput}
        onChange={handleFallbackChange}
      />

      <StencilOverlay
        stencil={activeStencil}
        visible={!!activeStencil}
        instruction={tPhoto("stencilInstruction")}
      />

      {viewerOpen && viewerItems.length > 0 ? (
        <PhotoViewer
          items={viewerItems}
          index={0}
          onClose={() => setViewerOpen(false)}
          onIndexChange={() => {}}
        />
      ) : null}

      {/* Невидимый прелоад иллюстраций exterior/interior шагов —
          Next.js-оптимизатор успевает обработать оба ассета во время
          селфи, и на шагах фото кузова/салона они появляются мгновенно.
          aria-hidden + off-screen контейнер: ассистивные технологии и
          верстка их не видят. */}
      <div className={styles.preloadHidden} aria-hidden>
        <Image
          src="/pipeline/car_exterior.png"
          alt=""
          width={680}
          height={1000}
          priority
        />
        <Image
          src="/pipeline/car_interior.png"
          alt=""
          width={680}
          height={1000}
          priority
        />
      </div>
    </div>
  );
}
