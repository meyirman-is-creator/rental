"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { DocThumb } from "@/widgets/client/profile/documents-section";
import type {
  DocumentRejectionReasonCode,
  KycDocumentField,
} from "@/entities/auth/me";
import { resolveUploadControl } from "../lib";
import { ReuploadOverlay } from "./reupload-overlay";
import styles from "./document-uploader-card.module.scss";

interface DocumentUploaderCardProps {
  documentKey: KycDocumentField;
  reasonCode: DocumentRejectionReasonCode;
  comment: string | null;
  currentUrl: string | null;
  isCitizenKz: boolean;
  pending: boolean;
  onFilePicked: (file: File) => void;
}

/**
 * Карточка одного отклонённого документа. Показывает превью старого файла,
 * причину отклонения, кнопку «Перезагрузить», которая открывает fullscreen
 * оверлей с существующим Step-компонентом (SelfieStep/DocumentPhotoStep/PdfUploadStep).
 */
export function DocumentUploaderCard({
  documentKey,
  reasonCode,
  comment,
  currentUrl,
  isCitizenKz,
  pending,
  onFilePicked,
}: DocumentUploaderCardProps) {
  const t = useTranslations("clientProfile");
  const [overlayOpen, setOverlayOpen] = useState(false);

  const control = resolveUploadControl(documentKey, currentUrl, isCitizenKz);

  const handlePicked = (file: File) => {
    setOverlayOpen(false);
    onFilePicked(file);
  };

  const showComment = reasonCode === "OTHER" && comment && comment.trim().length > 0;

  return (
    <div className={styles.card}>
      <div className={styles.thumb}>
        <DocThumb url={currentUrl} small />
      </div>
      <div className={styles.body}>
        <div className={styles.label}>
          {t(
            `edit.documentLabels.${
              // Иностранцу `id_front` физически = паспорт (бэковый alias
              // passport → id_front). Показываем «Паспорт», а не
              // «Удостоверение — лицевая сторона».
              !isCitizenKz && documentKey === "id_front"
                ? "passport"
                : documentKey
            }`,
          )}
        </div>
        <div className={styles.reasonRow}>
          <span className={styles.reasonLabel}>{t("edit.reasonLabel")}</span>
          <span className={styles.reasonValue}>
            {t(`edit.reasons.${reasonCode}`)}
          </span>
        </div>
        {showComment && (
          <div className={styles.comment} aria-label="reviewer comment">
            {comment}
          </div>
        )}
        <div className={styles.actions}>
          <button
            type="button"
            className={styles.reuploadBtn}
            onClick={() => setOverlayOpen(true)}
            disabled={pending}
          >
            {t("edit.reupload")}
          </button>
        </div>
      </div>

      {pending && (
        <div className={styles.pending} aria-live="polite">
          {t("edit.pending")}
        </div>
      )}

      <ReuploadOverlay
        open={overlayOpen}
        documentKey={documentKey}
        control={control}
        isCitizenKz={isCitizenKz}
        onClose={() => setOverlayOpen(false)}
        onFilePicked={handlePicked}
      />
    </div>
  );
}
