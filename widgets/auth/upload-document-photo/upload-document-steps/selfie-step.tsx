"use client";

import React, { useCallback, useRef, useState } from "react";
import { MdPerson } from "react-icons/md";
import { UploadDocumentConsentDocViewer } from "@/features/auth/auth-upload-document/upload-document-consent-doc-viewer";
import { NativeCamera } from "@/shared/utils/native-camera";
import styles from "./selfie-step.module.scss";

const CONSENT_DOC_URL = "/docs/html/consent_to_the_processing_of_personaldata.html";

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
}: SelfieStepProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [showConsentViewer, setShowConsentViewer] = useState(false);

  const handleClick = useCallback(async () => {
    if (NativeCamera.isAvailable()) {
      try {
        const base64 = await NativeCamera.capturePhoto("front");
        const file = NativeCamera.base64ToFile(base64, "selfie_photo.jpg");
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
          accept="image/*"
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
    </div>
  );
}
