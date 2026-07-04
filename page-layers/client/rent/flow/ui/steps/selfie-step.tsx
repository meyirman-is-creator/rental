"use client";

import { useMemo, useRef, useState, type ChangeEvent } from "react";
import Image from "next/image";
import { Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";
import type { PhotoPhase } from "@/entities/client/rent/flow";
import { useRentOverviewData } from "@/entities/client/rent/overview";
import { useSelfieUpload } from "@/features/client/rent/flow/photos/use-selfie-upload";
import { StepFooter } from "@/widgets/client/rent/flow";
import { StencilOverlay } from "@/shared/ui/stencil-overlay";
import { RetryImage } from "@/shared/ui/retry-image";
import { getImageUrl } from "@/shared/utils/imageUtils";
import type { StepProps } from "../../model/step-registry";
import styles from "./selfie-step.module.scss";

interface Props extends StepProps {
  phase: PhotoPhase;
}

export function SelfieStep({
  state,
  rentalId,
  phase,
  onContinue,
  onUploadDone,
  progress,
}: Props) {
  const t = useTranslations("clientRentFlow");
  const tPhoto = useTranslations("clientRentFlow.photo");

  const key = phase === "before" ? "before_selfie" : "after_selfie";
  const entry = (state.checklist as unknown as Record<string, unknown>)[key] as
    | { have: number; need: number; ok: boolean }
    | undefined;
  const have = entry?.have ?? 0;
  const need = entry?.need ?? 0;
  const ok = entry?.ok ?? false;

  const photoTitle = t(`photo.${phase}.selfie.title`);
  // Инструкция на нативной камере — развёрнутая версия из captureLabel
  // (в шапке экрана остаётся короткий title).
  const cameraTitle = t(`photo.${phase}.selfie.captureLabel`);

  const {
    captureAndUpload,
    reshootSelfie,
    uploadPicked,
    pending,
    error,
    activeStencil,
    lastPreviewUrl,
  } = useSelfieUpload({
    rentalId,
    phase,
    photoTitle: cameraTitle,
    onUploadDone,
  });

  const { data: overview } = useRentOverviewData(rentalId);
  const backendSelfieUrl = useMemo(() => {
    if (!overview) return null;
    const photos =
      phase === "before" ? overview.photos_before : overview.photos_after;
    const raw = photos.find((p) =>
      p.replace(/\\/g, "/").includes(`/client/${phase}/selfie/`),
    );
    return raw ? getImageUrl(raw) : null;
  }, [overview, phase]);
  const displayUrl = lastPreviewUrl ?? backendSelfieUrl;

  const fallbackInputRef = useRef<HTMLInputElement>(null);
  const overwriteRef = useRef(false);
  const [viewerOpen, setViewerOpen] = useState(false);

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

  const showPreview = have > 0 || !!displayUrl;

  return (
    <div className={styles.wrap} data-scroll-container>
      <div className={styles.body}>
        <div className={styles.header}>
          <h1 className={styles.title}>{photoTitle}</h1>
          <p className={styles.desc}>{t(`photo.${phase}.selfie.desc`)}</p>
        </div>

        {showPreview ? (
          <div className={styles.preview}>
            <button
              type="button"
              className={styles.previewFrame}
              onClick={() => displayUrl && setViewerOpen(true)}
              disabled={!displayUrl}
              aria-label={photoTitle}
            >
              {displayUrl ? (
                <RetryImage
                  src={displayUrl}
                  className={styles.previewImg}
                />
              ) : (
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

        {have > 0 && need > 0 ? (
          <p className={styles.counter}>
            {have} / {need}
          </p>
        ) : null}
      </div>

      <StepFooter
        primaryLabel={t("photo.next")}
        onPrimary={onContinue}
        primaryDisabled={!ok}
        progress={progress ?? undefined}
        hint={error ? <span className={styles.err}>{error}</span> : null}
      />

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

      {viewerOpen && displayUrl ? (
        <div
          className={styles.viewerBackdrop}
          onClick={() => setViewerOpen(false)}
          role="presentation"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={displayUrl}
            alt={photoTitle}
            className={styles.viewerImg}
          />
        </div>
      ) : null}
    </div>
  );
}
