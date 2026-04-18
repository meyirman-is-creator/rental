"use client";

import { useState, useCallback, useMemo, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  validateInformationsField,
  isInformationsFormValid,
  type InformationsFieldName,
} from "@/features/auth/upload-document/validation";
import { uploadDocuments, FIELD_TO_FILE_KEY } from "@/entities/auth/kyc";
import { getMe, getMyApplication } from "@/entities/auth/me";
import {
  saveMeCache,
  getMeCache,
  type MeCacheData,
} from "@/entities/auth/session";
import type { DocumentUploadInput } from "@/entities/auth/kyc";
import {
  buildInput,
  type FormState,
  type InputOverrides,
  type SaveableField,
} from "../lib/build-payload";
import { saveOnBlur as doSaveOnBlur } from "../lib/save-on-blur";
import { updateUrlFromForm } from "../lib/url-sync";

type FormErrors = Record<string, string>;

export function usePersonalInfo() {
  const t = useTranslations("authUploadDocumentInformations");
  const router = useRouter();
  const searchParams = useSearchParams();
  const isCitizen = searchParams.get("citizen") === "true";

  const getParam = (key: string) => searchParams.get(key) ?? "";

  const [firstName, setFirstName] = useState(() => getParam("firstName"));
  const [lastName, setLastName] = useState(() => getParam("lastName"));
  const [passportNumber, setPassportNumber] = useState(() => getParam("passportNumber"));
  const [iin, setIin] = useState(() => getParam("iin"));
  const [dateOfBirth, setDateOfBirth] = useState(() => getParam("birthDate"));
  const [errors, setErrors] = useState<FormErrors>({});
  const [showConsentViewer, setShowConsentViewer] = useState(false);
  const [initialLoadDone] = useState(true);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const hasUserChangedRef = useRef(false);

  const monthNames = useMemo(
    () => [
      t("monthJan"),
      t("monthFeb"),
      t("monthMar"),
      t("monthApr"),
      t("monthMay"),
      t("monthJun"),
      t("monthJul"),
      t("monthAug"),
      t("monthSep"),
      t("monthOct"),
      t("monthNov"),
      t("monthDec"),
    ],
    [t]
  );

  const { todayStr, currentYear } = useMemo(() => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const pad = (n: number) => String(n).padStart(2, "0");
    const todayStr = `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`;
    const currentYear = now.getFullYear();
    return { todayStr, currentYear };
  }, []);

  const formData = {
    firstName,
    lastName,
    dateOfBirth,
    passportNumber,
    iin,
  };
  const isValid = isInformationsFormValid(formData, errors, isCitizen);

  const formState = useMemo(
    (): FormState => ({
      firstName,
      lastName,
      dateOfBirth,
      passportNumber,
      iin,
      isCitizen,
    }),
    [firstName, lastName, dateOfBirth, passportNumber, iin, isCitizen]
  );

  const doUrlUpdate = useCallback(() => {
    updateUrlFromForm(new URLSearchParams(searchParams.toString()), formState, router);
  }, [searchParams, formState, router]);

  const saveOnBlur = useCallback(
    (fieldOrOverrides?: SaveableField | InputOverrides) => {
      if (!initialLoadDone || !hasUserChangedRef.current) return;
      doSaveOnBlur(fieldOrOverrides, {
        state: formState,
        isValid,
        onSaveError: setSaveError,
        onUrlUpdate: doUrlUpdate,
      });
    },
    [initialLoadDone, formState, isValid, doUrlUpdate]
  );

  const updateField = useCallback(
    (name: InformationsFieldName, value: string) => {
      const errorKey = validateInformationsField(name, value, {
        isCitizen,
        birthDate: dateOfBirth,
      });
      setErrors((prev) => {
        const next = { ...prev };
        if (errorKey) {
          next[name] = t(errorKey);
        } else {
          delete next[name];
        }
        return next;
      });
    },
    [t, isCitizen, dateOfBirth]
  );

  const handleChange = useCallback(
    (name: InformationsFieldName, value: string) => {
      hasUserChangedRef.current = true;
      switch (name) {
        case "firstName":
          setFirstName(value);
          break;
        case "lastName":
          setLastName(value);
          break;
        case "passportNumber":
          setPassportNumber(value);
          break;
        case "iin":
          setIin(value.replace(/\D/g, "").slice(0, 12));
          break;
        case "dateOfBirth":
          setDateOfBirth(value);
          break;
      }
      const valueToValidate = name === "iin" ? value.replace(/\D/g, "").slice(0, 12) : value;
      updateField(name, valueToValidate);
      if (name === "dateOfBirth" && isCitizen && iin) {
        const iinErrorKey = validateInformationsField("iin", iin, {
          isCitizen: true,
          birthDate: value,
        });
        setErrors((prev) => {
          const next = { ...prev };
          if (iinErrorKey) next.iin = t(iinErrorKey);
          else delete next.iin;
          return next;
        });
      }
    },
    [updateField, isCitizen, iin, t]
  );

  const citizenQuery = isCitizen ? "?citizen=true" : "?citizen=false";
  const backHref = `/auth/upload-document${citizenQuery}`;

  const handleContinue = useCallback(async () => {
    if (!isValid) return;
    setSaveError(null);
    setSubmitting(true);
    try {
      await uploadDocuments(buildInput(formState) as DocumentUploadInput);
      const [me, application] = await Promise.all([getMe(), getMyApplication().catch(() => null)]);
      const meCachePayload: MeCacheData = {
        id: me.id,
        isEmailVerified: me.isEmailVerified,
        isDocumentsUploaded: me.isDocumentsUploaded,
        isInformationsFilled: me.isInformationsFilled,
        isCitizenKz: me.isCitizenKz,
        isContractsSigned: me.isContractsSigned,
        isPhotosUploaded: me.isPhotosUploaded,
        isCertificatesUploaded: me.isCertificatesUploaded,
        email: me.email,
        role: me.role,
        firstName: firstName.trim() || null,
        lastName: lastName.trim() || null,
        patronymic: null,
        iin: iin || null,
        passportNumber: passportNumber.trim() || null,
        birthDate: dateOfBirth || null,
        documentFrontUrl: me.documentFrontUrl,
        documentBackUrl: me.documentBackUrl,
        selfieUrl: me.selfieUrl,
        driversLicenseUrl: application?.driversLicenseUrl ?? null,
      };
      saveMeCache(meCachePayload);
      const photoStepKeys = (() => {
        if (!isCitizen) return ["selfie", "passport", "drivers_license"];
        const fromUrl = searchParams.get("mode");
        if (fromUrl === "electronic") return ["selfie", "id_front", "drivers_license"];
        if (fromUrl === "photo") return ["selfie", "id_front", "id_back", "drivers_license"];
        const fromCache = typeof window !== "undefined" ? getMeCache()?.kzDocumentsUploadMode : null;
        if (fromCache === "electronic") return ["selfie", "id_front", "drivers_license"];
        return ["selfie", "id_front", "id_back", "drivers_license"];
      })();

      const src: Record<string, string | null> = {
        documentFrontUrl: me.documentFrontUrl,
        documentBackUrl: me.documentBackUrl,
        selfieUrl: me.selfieUrl,
        driversLicenseUrl: application?.driversLicenseUrl ?? null,
      };
      const urls: Record<string, string> = {};
      for (const [field, value] of Object.entries(src)) {
        if (!value) continue;
        const keys = FIELD_TO_FILE_KEY[field as keyof typeof FIELD_TO_FILE_KEY];
        if (keys) {
          for (const fk of keys) {
            if (photoStepKeys.includes(fk)) {
              urls[fk] = value;
              break;
            }
          }
        }
      }
      let stepIndex = 0;
      for (let i = 0; i < photoStepKeys.length; i++) {
        if (!urls[photoStepKeys[i]]) {
          stepIndex = i;
          break;
        }
        stepIndex = i + 1;
      }
      if (stepIndex >= photoStepKeys.length) stepIndex = photoStepKeys.length - 1;
      const params = new URLSearchParams(searchParams.toString());
      params.set("citizen", String(isCitizen));
      params.set("step", String(stepIndex));
      if (firstName.trim()) params.set("firstName", firstName.trim());
      if (lastName.trim()) params.set("lastName", lastName.trim());
      if (dateOfBirth) params.set("birthDate", dateOfBirth);
      if (iin) params.set("iin", iin);
      if (passportNumber.trim()) params.set("passportNumber", passportNumber.trim());
      if (me.documentFrontUrl) params.set("documentFrontUrl", me.documentFrontUrl);
      if (me.documentBackUrl) params.set("documentBackUrl", me.documentBackUrl);
      if (me.selfieUrl) params.set("selfieUrl", me.selfieUrl);
      if (application?.driversLicenseUrl) params.set("driversLicenseUrl", application.driversLicenseUrl);
      if (isCitizen && typeof window !== "undefined") {
        const m = getMeCache()?.kzDocumentsUploadMode;
        if (m === "electronic" || m === "photo") params.set("mode", m);
      }
      router.push(`/auth/upload-document/photos?${params.toString()}`);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : String(err));
    } finally {
      setSubmitting(false);
    }
  }, [
    isValid,
    isCitizen,
    searchParams,
    router,
    formState,
    firstName,
    lastName,
    dateOfBirth,
    iin,
    passportNumber,
  ]);

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      handleContinue();
    },
    [handleContinue]
  );

  const onBack = useCallback(() => {
    router.push(backHref);
  }, [router, backHref]);

  return {
    t,
    firstName,
    lastName,
    passportNumber,
    iin,
    dateOfBirth,
    errors,
    isCitizen,
    isValid,
    monthNames,
    todayStr,
    currentYear,
    saveError,
    submitting,
    showConsentViewer,
    setShowConsentViewer,
    handleChange,
    saveOnBlur,
    handleContinue,
    handleSubmit,
    onBack,
  };
}

export type PersonalInfoFormProps = ReturnType<typeof usePersonalInfo>;
