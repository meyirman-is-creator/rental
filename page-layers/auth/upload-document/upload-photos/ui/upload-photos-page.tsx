"use client";

import { useTranslations } from "next-intl";
import { UploadPhotosFlow } from "@/features/auth/upload-document/upload-photos";
import { UploadDocumentProgressBar } from "@/widgets/auth/upload-document/progress-bar";

export function UploadPhotosPage() {
  const t = useTranslations("authUploadDocument");
  return (
    <UploadPhotosFlow
      topSlot={
        <UploadDocumentProgressBar
          route="photos"
          ariaLabel={t("progressAriaLabel")}
        />
      }
    />
  );
}
