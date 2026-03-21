"use client";

import React, { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { setCitizenKz } from "@/entities/client";
import { getMe, getMyApplication, saveMeCache } from "@/entities/auth";
import { useAppSelector } from "@/shared/lib/hooks";
import { selectUser } from "@/entities/auth/model/selectors";
import { UploadDocumentHeader } from "@/widgets/auth/upload-document/upload-document-header";
import { BonusTimer } from "@/widgets/auth/upload-document/bonus-timer";
import { UploadDocumentSupports } from "@/widgets/auth/upload-document/supports";
import { UploadDocumentMap } from "@/features/auth/shared/mapbox";
import styles from "./choose-citizenship-form.module.scss";

const SITE_URL = "https://azvmotors.kz/";

export function ChooseCitizenshipForm() {
  const t = useTranslations("authUploadDocument");
  const router = useRouter();
  const user = useAppSelector(selectUser);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [supportOpen, setSupportOpen] = useState(false);

  const toDateOnly = useCallback((v: string | null | undefined) =>
    v && typeof v === "string" && v.length >= 10 ? v.slice(0, 10) : "", []);

  const handleSelect = useCallback(
    async (isCitizen: boolean) => {
      setError(null);
      setLoading(true);
      try {
        await setCitizenKz(isCitizen);
        const [me, application] = await Promise.all([getMe(), getMyApplication()]);
        const iin = application?.iin ?? me.iin ?? null;
        const birthDate = toDateOnly(me.birthDate);
        const driverLicenseExpiry = toDateOnly(me.driversLicenseExpiry);
        const expiry = toDateOnly(application?.idCardExpiry);
        saveMeCache({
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
          firstName: me.firstName,
          lastName: me.lastName,
          patronymic: me.middleName,
          iin,
          passportNumber: me.passportNumber,
          birthDate,
          driverLicenseExpiry,
          idCardExpiry: expiry,
          passportExpiry: expiry,
        });
        const params = new URLSearchParams();
        params.set("citizen", String(isCitizen));
        if (me.firstName) params.set("firstName", me.firstName);
        if (me.lastName) params.set("lastName", me.lastName);
        if (me.middleName) params.set("patronymic", me.middleName);
        if (iin) params.set("iin", iin);
        if (me.passportNumber) params.set("passportNumber", me.passportNumber);
        if (birthDate) params.set("birthDate", birthDate);
        if (driverLicenseExpiry) params.set("driverLicenseExpiry", driverLicenseExpiry);
        if (expiry) {
          params.set("idCardExpiry", expiry);
          params.set("passportExpiry", expiry);
        }
        router.push(`/auth/upload-document/informations?${params.toString()}`);
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
      } finally {
        setLoading(false);
      }
    },
    [router, toDateOnly]
  );

  const handleSelectYes = useCallback(() => handleSelect(true), [handleSelect]);
  const handleSelectNo = useCallback(() => handleSelect(false), [handleSelect]);

  return (
    <div className={styles.container}>
      <UploadDocumentHeader onSupportOpen={() => setSupportOpen(true)} />

      <div className={styles.content}>
        <UploadDocumentMap />

        <h1 className={styles.headline}>{t("headline")}</h1>
        <p className={styles.subheadline}>{t("subheadline")}</p>

        {error && (
          <p className={styles.error} role="alert">
            {error}
          </p>
        )}
        <div className={styles.buttons}>
          <button
            type="button"
            className={`${styles.button} ${styles.buttonPrimary}`}
            onClick={handleSelectYes}
            disabled={loading}
          >
            {loading ? "…" : t("yesButton")}
          </button>
          <button
            type="button"
            className={`${styles.button} ${styles.buttonOutline}`}
            onClick={handleSelectNo}
            disabled={loading}
          >
            {t("noButton")}
          </button>
        </div>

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

      <UploadDocumentSupports
        open={supportOpen}
        onClose={() => setSupportOpen(false)}
      />
    </div>
  );
}
