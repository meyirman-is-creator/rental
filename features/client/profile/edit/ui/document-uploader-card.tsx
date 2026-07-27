"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { DocThumb } from "@/widgets/client/profile/documents-section";
import type {
  DocumentRejectionReasonCode,
  KycDocumentField,
} from "@/entities/auth/me";
import styles from "./document-uploader-card.module.scss";

interface DocumentUploaderCardProps {
  documentKey: KycDocumentField;
  reasonCode: DocumentRejectionReasonCode;
  comment: string | null;
  currentUrl: string | null;
  isCitizenKz: boolean;
  pending: boolean;
}

export function DocumentUploaderCard({
  documentKey,
  reasonCode,
  comment,
  currentUrl,
  isCitizenKz,
  pending,
}: DocumentUploaderCardProps) {
  const t = useTranslations("clientProfile");
  const router = useRouter();

  const showComment =
    reasonCode === "OTHER" && comment && comment.trim().length > 0;

  return (
    <div className={styles.card}>
      <div className={styles.thumb}>
        <DocThumb url={currentUrl} small />
      </div>
      <div className={styles.body}>
        <div className={styles.label}>
          {t(
            `edit.documentLabels.${
              // Иностранцу id_front физически = паспорт (бэковый alias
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
            onClick={() => router.push(`/client/profile/edit/${documentKey}`)}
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
    </div>
  );
}
