"use client";

import React, { useCallback, useRef, useState } from "react";
import Image from "next/image";
import { UploadDocumentConsentDocViewer } from "@/features/auth/auth-upload-document/upload-document-consent-doc-viewer";
import { NativeCamera } from "@/shared/utils/native-camera";
import styles from "./document-photo-step.module.scss";

const CONSENT_DOC_URL = "/docs/html/consent_to_the_processing_of_personaldata.html";

interface DocumentPhotoStepProps {
  stepNumber: number;
  title: string;
  description: string;
  templateImage: string;
  buttonText: string;
  onPhotoTaken: (file: File) => void;
  onBack: () => void;
  backLabel: string;
  consentBeforeLink: string;
  consentLink: string;
  consentDocTitle: string;
  documentNote?: string;
}

export function DocumentPhotoStep({
  stepNumber,
  title,
  description,
  templateImage,
  buttonText,
  onPhotoTaken,
  onBack,
  backLabel,
  consentBeforeLink,
  consentLink,
  consentDocTitle,
  documentNote,
}: DocumentPhotoStepProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [showConsentViewer, setShowConsentViewer] = useState(false);

  const handleClick = useCallback(async () => {
    if (NativeCamera.isAvailable()) {
      try {
        const base64 = await NativeCamera.capturePhoto("back");
        const file = NativeCamera.base64ToFile(base64, "document_photo.jpg");
        onPhotoTaken(file);
      } catch {
        inputRef.current?.click();
      }
      return;
    }
    inputRef.current?.click();
  }, [onPhotoTaken]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onPhotoTaken(file);
      e.target.value = "";
    }
  };

  const isSvg = templateImage.endsWith(".svg");

  return (
    <div className={styles.container}>
      <div className={styles.templateArea}>
        <Image
          src={templateImage}
          alt=""
          width={340}
          height={215}
          className={styles.templateImage}
          priority
          unoptimized={isSvg}
        />
      </div>

      <div className={styles.content}>
        <h2 className={styles.title}>
          {stepNumber}. {title}
        </h2>
        <p className={styles.description}>{description}</p>
        {documentNote && (
          <p className={styles.documentNote}>{documentNote}</p>
        )}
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
          accept="image/*"
          capture="environment"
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
    </div>
  );
}
