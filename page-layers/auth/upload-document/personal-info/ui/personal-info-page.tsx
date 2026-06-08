"use client";

import { useTranslations } from "next-intl";
import { PersonalInfoForm, usePersonalInfo } from "@/features/auth/upload-document/personal-info";
import { UploadDocumentProgressBar } from "@/widgets/auth/upload-document/progress-bar";

export function PersonalInfoPage() {
  const t = useTranslations("authUploadDocument");
  const props = usePersonalInfo();
  return (
    <PersonalInfoForm
      {...props}
      topSlot={
        <UploadDocumentProgressBar
          route="personalInfo"
          ariaLabel={t("progressAriaLabel")}
        />
      }
    />
  );
}
