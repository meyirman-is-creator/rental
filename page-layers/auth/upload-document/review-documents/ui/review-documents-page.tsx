"use client";

import { useTranslations } from "next-intl";
import { ReviewDocumentsView } from "@/features/auth/upload-document/review-documents";
import { UploadDocumentProgressBar } from "@/widgets/auth/upload-document/progress-bar";

export function ReviewDocumentsPage() {
  const t = useTranslations("authUploadDocument");
  return (
    <ReviewDocumentsView
      topSlot={
        <UploadDocumentProgressBar
          route="review"
          ariaLabel={t("progressAriaLabel")}
        />
      }
    />
  );
}
