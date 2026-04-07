"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useAppSelector } from "@/shared/lib/hooks";
import { selectUser } from "@/entities/auth/model/selectors";
import {
  ChooseCitizenshipForm,
  useChooseCitizenship,
} from "@/features/auth/upload-document/choose-citizenship";
import { UploadDocumentMap } from "@/features/auth/shared/mapbox";
import {
  BonusTimer,
  UploadDocumentHeader,
  UploadDocumentSupports,
} from "@/widgets/auth/upload-document";
import styles from "@/features/auth/upload-document/choose-citizenship/ui/choose-citizenship-form.module.scss";

const SITE_URL = "https://azvmotors.kz/";

export function ChooseCitizenshipPage() {
  const t = useTranslations("authUploadDocument");
  const user = useAppSelector(selectUser);
  const [supportOpen, setSupportOpen] = useState(false);
  const { loading, error, handleSelectYes, handleSelectNo } = useChooseCitizenship();

  return (
    <div className={styles.container}>
      <UploadDocumentHeader onSupportOpen={() => setSupportOpen(true)} />

      <div className={styles.content}>
        <UploadDocumentMap />

        <ChooseCitizenshipForm
          loading={loading}
          error={error}
          onSelectYes={handleSelectYes}
          onSelectNo={handleSelectNo}
        />

        <BonusTimer createdAt={user?.createdAt} bonusText={t("bonusText")} />

        <a
          href={SITE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className={styles.siteLink}
        >
          {t("siteLink")}
        </a>
      </div>

      <UploadDocumentSupports open={supportOpen} onClose={() => setSupportOpen(false)} />
    </div>
  );
}
