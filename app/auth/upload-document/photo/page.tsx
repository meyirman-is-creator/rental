"use client";

import React, { useState, useCallback, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { DocumentPhotoStep, SelfieStep } from "@/widgets/auth/upload-document-photo/upload-document-steps";
import styles from "./page.module.scss";

interface StepConfig {
  type: "document" | "selfie";
  fileKey: string;
  templateImage?: string;
  title: string;
  description: string;
  buttonText: string;
}

interface CapturedFiles {
  [key: string]: File;
}

export default function UploadDocumentPhotoPage() {
  const t = useTranslations("authUploadDocumentPhoto");
  const router = useRouter();
  const searchParams = useSearchParams();
  const isCitizen = searchParams.get("citizen") === "true";

  const [currentStep, setCurrentStep] = useState(0);
  const [files, setFiles] = useState<CapturedFiles>({});

  const steps: StepConfig[] = useMemo(() => {
    if (isCitizen) {
      return [
        {
          type: "document",
          fileKey: "id_front",
          templateImage: "/upload-document/id.png",
          title: t("rkStep1Title"),
          description: t("rkStep1Desc"),
          buttonText: t("takePhoto"),
        },
        {
          type: "document",
          fileKey: "id_back",
          templateImage: "/upload-document/id-back.png",
          title: t("rkStep2Title"),
          description: t("rkStep2Desc"),
          buttonText: t("takePhoto"),
        },
        {
          type: "document",
          fileKey: "drivers_license",
          templateImage: "/upload-document/car-id.png",
          title: t("rkStep3Title"),
          description: t("rkStep3Desc"),
          buttonText: t("takePhoto"),
        },
        {
          type: "selfie",
          fileKey: "selfie_with_license",
          title: t("rkStep4Title"),
          description: t("rkStep4Desc"),
          buttonText: t("takeSelfie"),
        },
        {
          type: "selfie",
          fileKey: "selfie",
          title: t("rkStep5Title"),
          description: t("rkStep5Desc"),
          buttonText: t("takeSelfie"),
        },
      ];
    }

    return [
      {
        type: "document",
        fileKey: "passport",
        templateImage: "/upload-document/passport-template.svg",
        title: t("foreignStep1Title"),
        description: t("foreignStep1Desc"),
        buttonText: t("takePhoto"),
      },
      {
        type: "selfie",
        fileKey: "selfie_with_passport",
        title: t("foreignStep2Title"),
        description: t("foreignStep2Desc"),
        buttonText: t("takeSelfie"),
      },
      {
        type: "document",
        fileKey: "drivers_license",
        templateImage: "/upload-document/car-id.png",
        title: t("foreignStep3Title"),
        description: t("foreignStep3Desc"),
        buttonText: t("takePhoto"),
      },
      {
        type: "selfie",
        fileKey: "selfie_with_license",
        title: t("foreignStep4Title"),
        description: t("foreignStep4Desc"),
        buttonText: t("takeSelfie"),
      },
      {
        type: "selfie",
        fileKey: "selfie",
        title: t("foreignStep5Title"),
        description: t("foreignStep5Desc"),
        buttonText: t("takeSelfie"),
      },
    ];
  }, [isCitizen, t]);

  const handlePhotoTaken = useCallback(
    (file: File) => {
      const step = steps[currentStep];
      setFiles((prev) => ({ ...prev, [step.fileKey]: file }));

      if (currentStep < steps.length - 1) {
        setCurrentStep((prev) => prev + 1);
      } else {
        // TODO: все фото собраны — отправить или перейти к заполнению данных
        // Файлы доступны в `files` + последний файл
      }
    },
    [currentStep, steps]
  );

  const handleBack = useCallback(() => {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1);
    } else {
      router.back();
    }
  }, [currentStep, router]);

  const step = steps[currentStep];
  const progressPct = ((currentStep + 1) / steps.length) * 100;

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.progress}>
          <div
            className={styles.progressBar}
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </header>

      <div key={currentStep} className={styles.stepWrapper}>
        {step.type === "document" ? (
          <DocumentPhotoStep
            stepNumber={currentStep + 1}
            title={step.title}
            description={step.description}
            templateImage={step.templateImage!}
            buttonText={step.buttonText}
            onPhotoTaken={handlePhotoTaken}
            onBack={handleBack}
            backLabel={t("back")}
            consentBeforeLink={t("consentBeforeLink")}
            consentLink={t("consentLink")}
            consentDocTitle={t("consentDocTitle")}
          />
        ) : (
          <SelfieStep
            stepNumber={currentStep + 1}
            title={step.title}
            description={step.description}
            buttonText={step.buttonText}
            onPhotoTaken={handlePhotoTaken}
            onBack={handleBack}
            backLabel={t("back")}
            consentBeforeLink={t("consentBeforeLink")}
            consentLink={t("consentLink")}
            consentDocTitle={t("consentDocTitle")}
          />
        )}
      </div>
    </div>
  );
}
