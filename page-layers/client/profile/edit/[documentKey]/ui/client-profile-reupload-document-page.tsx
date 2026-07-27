"use client";

import React, { useCallback, useEffect, useLayoutEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { ArrowLeft } from "lucide-react";
import {
  DocumentPhotoStep,
  PdfUploadStep,
  SelfieStep,
} from "@/widgets/auth/upload-document/upload-document-photo/upload-document-steps";
import type { KycDocumentField } from "@/entities/auth/me";
import { useClientAppHeader } from "@/shared/lib/client-app-header";
import { useAppSelector } from "@/shared/lib/hooks";
import { selectUser } from "@/entities/auth/session";
import {
  documentDescKey,
  documentTitleKey,
  pickCurrentUrl,
  resolveUploadControl,
  useResubmitFlow,
} from "@/features/client/profile/edit";
import styles from "./client-profile-reupload-document-page.module.scss";

const VALID_KEYS: readonly KycDocumentField[] = [
  "id_front",
  "id_back",
  "drivers_license",
  "selfie",
  "selfie_with_license",
];

function isValidDocumentKey(value: string): value is KycDocumentField {
  return (VALID_KEYS as readonly string[]).includes(value);
}

interface Props {
  documentKey: string;
}

export function ClientProfileReuploadDocumentPage({ documentKey }: Props) {
  const router = useRouter();
  const t = useTranslations("clientProfile");
  const tPhoto = useTranslations("authUploadDocumentPhoto");
  const { loading, application, pending, error, upload } = useResubmitFlow();
  const user = useAppSelector(selectUser);
  const { setHeader } = useClientAppHeader();

  const valid = isValidDocumentKey(documentKey);
  const typedKey = valid ? (documentKey as KycDocumentField) : null;
  const isCitizenKz = user?.isCitizenKz ?? true;

  // Заголовок в шапке — название документа. Кнопка «назад» ведёт в список.
  useLayoutEffect(() => {
    const labelKey =
      typedKey && !isCitizenKz && typedKey === "id_front"
        ? "passport"
        : (typedKey ?? "id_front");
    setHeader({
      title: t(`edit.documentLabels.${labelKey}`),
      left: (
        <button
          type="button"
          className={styles.headerBackBtn}
          onClick={() => router.push("/client/profile/edit")}
          aria-label={t("edit.back")}
        >
          <ArrowLeft size={20} strokeWidth={1.8} aria-hidden />
        </button>
      ),
      right: null,
    });
    return () => setHeader({ title: null, left: null, right: null });
  }, [t, setHeader, router, typedKey, isCitizenKz]);

  // Неизвестный документ в URL → назад в список без ошибки.
  useEffect(() => {
    if (!valid) router.replace("/client/profile/edit");
  }, [valid, router]);

  const control = useMemo(() => {
    if (!typedKey) return null;
    const currentUrl = pickCurrentUrl(user, application, typedKey);
    return resolveUploadControl(typedKey, currentUrl, isCitizenKz);
  }, [typedKey, user, application, isCitizenKz]);

  const handlePicked = useCallback(
    async (file: File) => {
      if (!typedKey) return;
      const result = await upload(typedKey, file);
      if (result === "ok") router.replace("/client/profile/edit");
    },
    [typedKey, upload, router],
  );

  const goBack = useCallback(() => {
    router.push("/client/profile/edit");
  }, [router]);

  if (!valid || !typedKey) {
    return (
      <div className={styles.container}>
        <div className={styles.loading}>{t("edit.loading")}</div>
      </div>
    );
  }

  if (loading || !user || !control) {
    return (
      <div className={styles.container}>
        <div className={styles.loading}>{t("edit.loading")}</div>
      </div>
    );
  }

  const commonProps = {
    stepNumber: 1,
    onBack: goBack,
    backLabel: t("edit.back"),
    consentBeforeLink: tPhoto("consentBeforeLink"),
    consentLink: tPhoto("consentLink"),
    consentDocTitle: tPhoto("consentDocTitle"),
  };

  const titleKey = documentTitleKey(typedKey, isCitizenKz);
  const descKey = documentDescKey(typedKey, isCitizenKz);
  const isPending = pending.has(typedKey);

  return (
    <div className={styles.container}>
      {error && (
        <div className={styles.errorInline} role="alert">
          {t("edit.uploadError")}
        </div>
      )}
      <div className={styles.stepWrap}>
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
            onPhotoTaken={handlePicked}
          />
        )}

        {control.kind === "camera-document" && (
          <DocumentPhotoStep
            {...commonProps}
            title={tPhoto(titleKey)}
            description={tPhoto(descKey)}
            buttonText={tPhoto("takePhoto")}
            templateImage={control.templateImage ?? "/upload-document/id.png"}
            onPhotoTaken={handlePicked}
          />
        )}

        {control.kind === "file-picker" && (
          <PdfUploadStep
            {...commonProps}
            title={tPhoto(titleKey)}
            description={tPhoto(descKey)}
            buttonText={tPhoto("uploadPdf")}
            onFileSelected={handlePicked}
          />
        )}
      </div>

      {isPending && (
        <div className={styles.pendingOverlay} aria-live="polite">
          {t("edit.pending")}
        </div>
      )}
    </div>
  );
}
