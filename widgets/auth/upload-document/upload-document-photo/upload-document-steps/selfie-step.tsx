"use client";

import React, { useCallback, useMemo, useRef, useState } from "react";
import { MdPerson } from "react-icons/md";
import { UploadDocumentConsentDocViewer } from "@/features/auth/upload-document/consent-doc-viewer";
import { NativeCamera } from "@/shared/utils/native-camera";
import { SELFIE_STENCIL, SELFIE_WITH_DOCUMENT_STENCIL } from "@/shared/constants/camera-stencils";
import { StencilOverlay } from "../StencilOverlay";
import styles from "./selfie-step.module.scss";

const CONSENT_DOC_URL = "/docs/html/consent_to_the_processing_of_personaldata.html";

export type SelfieStencilType = "selfie" | "selfieWithDocument";

interface SelfieStepProps {
  stepNumber: number;
  title: string;
  description: string;
  buttonText: string;
  onPhotoTaken: (file: File) => void;
  onBack: () => void;
  backLabel: string;
  consentBeforeLink: string;
  consentLink: string;
  consentDocTitle: string;
  /** Use "selfieWithDocument" for selfie with license/passport. Default: "selfie". */
  stencilType?: SelfieStencilType;
}

export function SelfieStep({
  stepNumber,
  title,
  description,
  buttonText,
  onPhotoTaken,
  onBack,
  backLabel,
  consentBeforeLink,
  consentLink,
  consentDocTitle,
  stencilType = "selfie",
}: SelfieStepProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [showConsentViewer, setShowConsentViewer] = useState(false);
  const [activeStencil, setActiveStencil] = useState(false);

  const stencil = useMemo(
    () => (stencilType === "selfieWithDocument" ? SELFIE_WITH_DOCUMENT_STENCIL : SELFIE_STENCIL),
    [stencilType]
  );

  const handleClick = useCallback(async () => {
    if (NativeCamera.isAvailable()) {
      setActiveStencil(true);
      try {
        const base64Images = await NativeCamera.captureMultiplePhotos(
          1,
          1,
          "front",
          stencil,
          title
        );
        const files = NativeCamera.base64ArrayToFiles(base64Images, "selfie_photo");
        if (files[0]) onPhotoTaken(files[0]);
      } catch {
        inputRef.current?.click();
      } finally {
        setTimeout(() => setActiveStencil(false), 120);
      }
      return;
    }
    inputRef.current?.click();
  }, [onPhotoTaken, title, stencil]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onPhotoTaken(file);
      e.target.value = "";
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.templateArea}>
        <div className={styles.iconCircle}>
          <MdPerson size={56} className={styles.icon} />
        </div>
      </div>

      <div className={styles.content}>
        <h2 className={styles.title}>
          {stepNumber}. {title}
        </h2>
        <p className={styles.description}>{description}</p>
      </div>

      <p className={styles.consentBlock}>
        {consentBeforeLink}
        <button
          type="button"
          className={styles.consentLink}
          onClick={() => setShowConsentViewer(true)}
        >
          {consentLink}
        </button>
      </p>

      <div className={styles.buttonArea}>
        <button
          type="button"
          className={styles.backButton}
          onClick={onBack}
          aria-label={backLabel}
        >
          {backLabel}
        </button>
        <button type="button" className={styles.button} onClick={handleClick}>
          {buttonText}
        </button>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/jpg,image/png,image/webp,image/heic,image/*"
          capture="user"
          onChange={handleChange}
          className={styles.hiddenInput}
        />
      </div>

      {showConsentViewer && (
        <UploadDocumentConsentDocViewer
          title={consentDocTitle}
          url={CONSENT_DOC_URL}
          onClose={() => setShowConsentViewer(false)}
        />
      )}
      <StencilOverlay stencil={stencil} visible={activeStencil} />
    </div>
  );
}
