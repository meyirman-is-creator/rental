"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { MdArrowBack, MdPhotoCamera, MdPictureAsPdf } from "react-icons/md";
import type { DocumentMode } from "../model/steps-config";
import styles from "./document-mode-selector.module.scss";

interface DocumentModeSelectorProps {
  onSelect: (mode: DocumentMode) => void;
  onBack: () => void;
}

export function DocumentModeSelector({ onSelect, onBack }: DocumentModeSelectorProps) {
  const t = useTranslations("authUploadDocumentPhoto");

  return (
    <div className={styles.container}>
      <header className={styles.topBar}>
        <button type="button" className={styles.backBtn} onClick={onBack} aria-label={t("back")}>
          <MdArrowBack size={26} />
        </button>
      </header>

      <div className={styles.inner}>
        <h1 className={styles.headline}>{t("chooseDocModeTitle")}</h1>
        <p className={styles.subheadline}>{t("chooseDocModeSubtitle")}</p>

        <div className={styles.cards}>
          <button type="button" className={styles.card} onClick={() => onSelect("electronic")}>
            <MdPictureAsPdf size={40} className={styles.cardIcon} aria-hidden />
            <span className={styles.cardTitle}>{t("modeElectronic")}</span>
            <span className={styles.cardDesc}>{t("modeElectronicDesc")}</span>
          </button>
          <button type="button" className={styles.card} onClick={() => onSelect("photo")}>
            <MdPhotoCamera size={40} className={styles.cardIcon} aria-hidden />
            <span className={styles.cardTitle}>{t("modePhoto")}</span>
            <span className={styles.cardDesc}>{t("modePhotoDesc")}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
