"use client";

import React, { useEffect } from "react";
import { useTranslations } from "next-intl";
import {
  DocumentPhotoStep,
  PdfUploadStep,
  SelfieStep,
} from "@/widgets/auth/upload-document/upload-document-photo/upload-document-steps";
import type { KycDocumentField } from "@/entities/auth/me";
import type { UploadControl } from "../lib";
import styles from "./reupload-overlay.module.scss";

interface ReuploadOverlayProps {
  open: boolean;
  documentKey: KycDocumentField;
  control: UploadControl;
  onClose: () => void;
  onFilePicked: (file: File) => void;
}

/**
 * Fullscreen-оверлей поверх страницы `/client/profile/edit` с существующим
 * Step-компонентом внутри. Не переписываем шаги — сервисные consent/back UX
 * сохраняются 1-в-1 с флоу первичной верификации.
 */
export function ReuploadOverlay({
  open,
  documentKey,
  control,
  onClose,
  onFilePicked,
}: ReuploadOverlayProps) {
  const tPhoto = useTranslations("authUploadDocumentPhoto");
  const tEdit = useTranslations("clientProfile");

  // Блокируем скролл body, пока оверлей открыт.
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  if (!open) return null;

  const commonProps = {
    stepNumber: 1,
    onBack: onClose,
    backLabel: tEdit("edit.close"),
    consentBeforeLink: tPhoto("consentBeforeLink"),
    consentLink: tPhoto("consentLink"),
    consentDocTitle: tPhoto("consentDocTitle"),
  };

  const titleKey = documentTitleKey(documentKey);
  const descKey = documentDescKey(documentKey);

  return (
    <div className={styles.overlay} role="dialog" aria-modal="true">
      <div className={styles.inner}>
        {control.kind === "camera-selfie" && (
          <SelfieStep
            {...commonProps}
            title={tPhoto(titleKey)}
            description={tPhoto(descKey)}
            buttonText={tPhoto("takeSelfie")}
            stencilType={
              control.stencilType === "selfieWithDocument"
                ? "selfieWithDocument"
                : "selfie"
            }
            onPhotoTaken={onFilePicked}
          />
        )}

        {control.kind === "camera-document" && (
          <DocumentPhotoStep
            {...commonProps}
            title={tPhoto(titleKey)}
            description={tPhoto(descKey)}
            buttonText={tPhoto("takePhoto")}
            // `resolveUploadControl` гарантирует непустой templateImage
            // (падение на дефолтный шаблон), поэтому дополнительный гейт
            // тут — только оверхед, из-за него оверлей открывался пустым.
            templateImage={control.templateImage ?? "/upload-document/id.png"}
            onPhotoTaken={onFilePicked}
          />
        )}

        {control.kind === "file-picker" && (
          <PdfUploadStep
            {...commonProps}
            title={tPhoto(titleKey)}
            description={tPhoto(descKey)}
            buttonText={tPhoto("uploadPdf")}
            onFileSelected={onFilePicked}
          />
        )}
      </div>
    </div>
  );
}

function documentTitleKey(key: KycDocumentField): string {
  switch (key) {
    case "id_front":
      return "rkStep1Title";
    case "id_back":
      return "rkStep2Title";
    case "drivers_license":
      return "rkStep3Title";
    case "selfie":
      return "rkStep5Title";
    case "selfie_with_license":
      return "rkStep5Title";
  }
}

function documentDescKey(key: KycDocumentField): string {
  switch (key) {
    case "id_front":
      return "rkStep1Desc";
    case "id_back":
      return "rkStep2Desc";
    case "drivers_license":
      return "rkStep3Desc";
    case "selfie":
      return "rkStep5Desc";
    case "selfie_with_license":
      return "rkStep5Desc";
  }
}
