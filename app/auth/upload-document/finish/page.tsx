"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { MdEdit } from "react-icons/md";
import { IoDocumentTextOutline } from "react-icons/io5";
import { getMe, getMyApplication } from "@/entities/auth";
import type { User, Application } from "@/entities/auth/model/types";
import styles from "./page.module.scss";

interface DocumentItem {
  label: string;
  url: string | null;
}

function isPdf(url: string): boolean {
  try {
    const path = new URL(url).pathname;
    return path.toLowerCase().endsWith(".pdf");
  } catch {
    return url.toLowerCase().endsWith(".pdf");
  }
}

export default function UploadDocumentFinishPage() {
  const t = useTranslations("authUploadDocumentFinish");
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlCitizen = searchParams.get("citizen") === "true";

  const [user, setUser] = useState<User | null>(null);
  const [application, setApplication] = useState<Application | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [me, app] = await Promise.all([
          getMe(),
          getMyApplication().catch(() => null),
        ]);
        if (cancelled) return;
        setUser(me);
        setApplication(app);
      } catch {
        /* silently fail */
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const isCitizen = user ? (user.isCitizenKz ?? urlCitizen) : urlCitizen;
  const citizenQuery = `?citizen=${isCitizen}`;
  const photosPath = `/auth/upload-document/photos${citizenQuery}`;
  const certificatesPath = `/auth/upload-document/certificates${citizenQuery}`;
  const informationsPath = `/auth/upload-document/informations${citizenQuery}`;

  const photoDocuments: DocumentItem[] = useMemo(() => {
    if (!user) return [];
    if (isCitizen) {
      return [
        { label: t("idFront"), url: user.documentFrontUrl },
        { label: t("idBack"), url: user.documentBackUrl },
        { label: t("driversLicense"), url: application?.driversLicenseUrl ?? null },
        { label: t("selfieWithLicense"), url: application?.selfieWithLicenseUrl ?? null },
        { label: t("selfie"), url: user.selfieUrl },
      ];
    }
    return [
      { label: t("passport"), url: user.documentFrontUrl },
      { label: t("selfieWithPassport"), url: user.selfieUrl },
      { label: t("driversLicense"), url: application?.driversLicenseUrl ?? null },
      { label: t("selfieWithLicense"), url: application?.selfieWithLicenseUrl ?? null },
    ];
  }, [user, application, isCitizen, t]);

  const certificateDocuments: DocumentItem[] = useMemo(() => {
    if (!isCitizen || !application) return [];
    const items: DocumentItem[] = [
      { label: t("psychNeurology"), url: application.psychNeurologyCertificateUrl },
      { label: t("pension"), url: application.pensionContributionsCertificateUrl },
    ];
    return items;
  }, [application, isCitizen, t]);

  const formatDate = (iso: string | null) => {
    if (!iso) return null;
    const d = iso.slice(0, 10);
    const [y, m, day] = d.split("-");
    return `${day}.${m}.${y}`;
  };

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.loadingWrapper}>
          <div className={styles.spinner} />
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <h1 className={styles.headline}>{t("title")}</h1>
        <p className={styles.subtitle}>{t("subtitle")}</p>

        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>{t("photosSection")}</h2>
            <button
              type="button"
              className={styles.editBtn}
              onClick={() => router.push(photosPath)}
            >
              <MdEdit size={16} />
              {t("edit")}
            </button>
          </div>
          <div className={styles.documentsGrid}>
            {photoDocuments.map((doc, index) => (
              <div key={index} className={styles.documentCard}>
                <div className={styles.documentImageWrap}>
                  {doc.url ? (
                    isPdf(doc.url) ? (
                      <div className={styles.pdfPlaceholder}>
                        <IoDocumentTextOutline size={32} />
                        <span>{t("pdfFile")}</span>
                      </div>
                    ) : (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img src={doc.url} alt={doc.label} className={styles.documentImage} />
                    )
                  ) : (
                    <div className={styles.noImage}>
                      <span>{t("noPhoto")}</span>
                    </div>
                  )}
                </div>
                <p className={styles.documentLabel}>{doc.label}</p>
              </div>
            ))}
          </div>
        </section>

        {isCitizen && certificateDocuments.length > 0 && (
          <section className={styles.section}>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>{t("certificatesSection")}</h2>
              <button
                type="button"
                className={styles.editBtn}
                onClick={() => router.push(certificatesPath)}
              >
                <MdEdit size={16} />
                {t("edit")}
              </button>
            </div>
            <div className={styles.documentsGrid}>
              {certificateDocuments.map((doc, index) => (
                <div key={index} className={styles.documentCard}>
                  <div className={styles.documentImageWrap}>
                    {doc.url ? (
                      isPdf(doc.url) ? (
                        <div className={styles.pdfPlaceholder}>
                          <IoDocumentTextOutline size={32} />
                          <span>{t("pdfFile")}</span>
                        </div>
                      ) : (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img src={doc.url} alt={doc.label} className={styles.documentImage} />
                      )
                    ) : (
                      <div className={styles.noImage}>
                        <span>{t("noPhoto")}</span>
                      </div>
                    )}
                  </div>
                  <p className={styles.documentLabel}>{doc.label}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>{t("infoSection")}</h2>
            <button
              type="button"
              className={styles.editBtn}
              onClick={() => router.push(informationsPath)}
            >
              <MdEdit size={16} />
              {t("edit")}
            </button>
          </div>
          {user && (
            <div className={styles.infoCard}>
              {user.lastName && (
                <div className={styles.infoRow}>
                  <span className={styles.infoLabel}>{t("lastName")}</span>
                  <span className={styles.infoValue}>{user.lastName}</span>
                </div>
              )}
              {user.firstName && (
                <div className={styles.infoRow}>
                  <span className={styles.infoLabel}>{t("firstName")}</span>
                  <span className={styles.infoValue}>{user.firstName}</span>
                </div>
              )}
              {user.middleName && (
                <div className={styles.infoRow}>
                  <span className={styles.infoLabel}>{t("middleName")}</span>
                  <span className={styles.infoValue}>{user.middleName}</span>
                </div>
              )}
              {isCitizen && (application?.iin ?? user.iin) && (
                <div className={styles.infoRow}>
                  <span className={styles.infoLabel}>{t("iin")}</span>
                  <span className={styles.infoValue}>{application?.iin ?? user.iin ?? ""}</span>
                </div>
              )}
              {!isCitizen && user.passportNumber && (
                <div className={styles.infoRow}>
                  <span className={styles.infoLabel}>{t("passportNumber")}</span>
                  <span className={styles.infoValue}>{user.passportNumber}</span>
                </div>
              )}
              {user.birthDate && (
                <div className={styles.infoRow}>
                  <span className={styles.infoLabel}>{t("dateOfBirth")}</span>
                  <span className={styles.infoValue}>{formatDate(user.birthDate)}</span>
                </div>
              )}
              {isCitizen && application?.idCardExpiry && (
                <div className={styles.infoRow}>
                  <span className={styles.infoLabel}>{t("idCardExpiry")}</span>
                  <span className={styles.infoValue}>{formatDate(application.idCardExpiry)}</span>
                </div>
              )}
              {!isCitizen && application?.idCardExpiry && (
                <div className={styles.infoRow}>
                  <span className={styles.infoLabel}>{t("passportExpiry")}</span>
                  <span className={styles.infoValue}>{formatDate(application.idCardExpiry)}</span>
                </div>
              )}
              {user.driversLicenseExpiry && (
                <div className={styles.infoRow}>
                  <span className={styles.infoLabel}>{t("driverLicenseExpiry")}</span>
                  <span className={styles.infoValue}>{formatDate(user.driversLicenseExpiry)}</span>
                </div>
              )}
            </div>
          )}
        </section>

      </div>

      <div className={styles.bottomActions}>
        <div className={styles.bottomActionsInner}>
          <button
            type="button"
            className={styles.viewCarsBtn}
            onClick={() => router.push("/auth/upload-document/map")}
          >
            {t("viewCars")}
          </button>
        </div>
      </div>
    </div>
  );
}
