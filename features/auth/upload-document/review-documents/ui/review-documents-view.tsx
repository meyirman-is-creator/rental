"use client";

import React, { useState, useEffect, useMemo, useCallback, type ReactNode } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { Pencil } from "lucide-react";
import { DocumentGrid } from "@/widgets/auth/upload-document/document-grid";
import { getMe, getMyApplication } from "@/entities/auth/me";
import { clearMeCache, getMeCache } from "@/entities/auth/session";
import {
  claimDocumentsBonus,
  type ClaimDocumentsBonusReason,
} from "@/entities/auth/kyc";
import type { User, Application } from "@/entities/auth/me";
import styles from "./review-documents-view.module.scss";

type BonusHint =
  | { kind: "success"; text: string }
  | { kind: "warn"; text: string }
  | null;

interface PhotoDocumentItem {
  label: string;
  url: string | null;
  editHref: string;
}

interface ReviewDocumentsViewProps {
  topSlot?: ReactNode;
}

export function ReviewDocumentsView({ topSlot }: ReviewDocumentsViewProps = {}) {
  const t = useTranslations("authUploadDocumentFinish");
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlCitizen = searchParams.get("citizen") === "true";
  const urlMode = searchParams.get("mode");

  const [user, setUser] = useState<User | null>(null);
  const [application, setApplication] = useState<Application | null>(null);
  const [loading, setLoading] = useState(true);
  const [claimingBonus, setClaimingBonus] = useState(false);
  const [bonusHint, setBonusHint] = useState<BonusHint>(null);

  const bonus = user?.earlyDocsBonus ?? null;
  // Бонус можно ещё получить только если он не выдан и окно не истекло.
  // Этот же предикат определяет копирайт CTA и сам факт вызова claim.
  const bonusClaimable = Boolean(bonus && !bonus.granted && !bonus.windowExpired);

  const targetPathAfterClaim = useMemo(() => {
    return (user?.role ?? "").toLowerCase() === "mechanic"
      ? "/mechanic/vehicles/map"
      : "/client/vehicles/map";
  }, [user?.role]);

  const formatReasonHint = useCallback(
    (reason: ClaimDocumentsBonusReason, ttlHours: number): BonusHint => {
      if (reason === "ok") {
        return {
          kind: "success",
          text: t("bonusGranted", { hours: ttlHours }),
        };
      }
      if (reason === "already_granted") {
        return { kind: "warn", text: t("bonusAlreadyGranted") };
      }
      if (reason === "window_expired") {
        return {
          kind: "warn",
          text: t("bonusWindowExpired", { hours: bonus?.windowHours ?? 24 }),
        };
      }
      return { kind: "warn", text: t("bonusError") };
    },
    [t, bonus?.windowHours],
  );

  const handlePrimaryAction = useCallback(async () => {
    if (claimingBonus) return;
    // Бонус недоступен — просто уходим в приложение, без сетевого вызова.
    if (!bonusClaimable) {
      router.push(targetPathAfterClaim);
      return;
    }

    setClaimingBonus(true);
    try {
      const result = await claimDocumentsBonus();
      setBonusHint(formatReasonHint(result.reason, result.ttlHours));
      // После claim'а кэш middleware ещё думает «бонус не выдан». Чистим его
      // явно — Auth-провайдер при следующем рендере перезапишет свежими
      // данными из /me, а middleware на следующей навигации сделает
      // fresh-fetch (нет earlyDocsBonusGranted в куки → принудительный re-fetch).
      clearMeCache();
      window.setTimeout(() => {
        router.push(targetPathAfterClaim);
      }, 1200);
    } catch {
      // Сеть упала — не блокируем переход. Хинт оставляем, чтобы юзер понял.
      setBonusHint({ kind: "warn", text: t("bonusError") });
      window.setTimeout(() => {
        router.push(targetPathAfterClaim);
      }, 1200);
    } finally {
      setClaimingBonus(false);
    }
  }, [
    bonusClaimable,
    claimingBonus,
    formatReasonHint,
    router,
    t,
    targetPathAfterClaim,
  ]);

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

  const [kzModeResolved, setKzModeResolved] = useState<"electronic" | "photo" | null>(() =>
    urlMode === "electronic" || urlMode === "photo" ? urlMode : null
  );

  useEffect(() => {
    if (urlMode === "electronic" || urlMode === "photo") {
      setKzModeResolved(urlMode);
      return;
    }
    const s = getMeCache()?.kzDocumentsUploadMode;
    if (s === "electronic" || s === "photo") setKzModeResolved(s);
  }, [urlMode]);

  const kzElectronic = isCitizen && kzModeResolved === "electronic";

  const informationsPath = useMemo(() => {
    const q = new URLSearchParams(searchParams.toString());
    q.set("citizen", String(isCitizen));
    const mode = kzModeResolved ?? (isCitizen ? "photo" : null);
    if (mode === "electronic" || mode === "photo") q.set("mode", mode);
    q.delete("step");
    return `/auth/upload-document/informations?${q.toString()}`;
  }, [searchParams, isCitizen, kzModeResolved]);

  const buildPhotosEditHref = useCallback(
    (stepIndex: number) => {
      const q = new URLSearchParams(searchParams.toString());
      q.set("citizen", String(isCitizen));
      const mode =
        kzModeResolved ?? (isCitizen ? "photo" : null);
      if (mode === "electronic" || mode === "photo") q.set("mode", mode);
      q.set("step", String(stepIndex));
      return `/auth/upload-document/photos?${q.toString()}`;
    },
    [searchParams, isCitizen, kzModeResolved]
  );

  const photoDocuments: PhotoDocumentItem[] = useMemo(() => {
    if (!user) return [];
    if (isCitizen && kzElectronic) {
      return [
        { label: t("selfie"), url: user.selfieUrl, editHref: buildPhotosEditHref(0) },
        { label: t("idFront"), url: user.documentFrontUrl, editHref: buildPhotosEditHref(1) },
        { label: t("driversLicense"), url: application?.driversLicenseUrl ?? null, editHref: buildPhotosEditHref(2) },
      ];
    }
    if (isCitizen) {
      return [
        { label: t("selfie"), url: user.selfieUrl, editHref: buildPhotosEditHref(0) },
        { label: t("idFront"), url: user.documentFrontUrl, editHref: buildPhotosEditHref(1) },
        { label: t("idBack"), url: user.documentBackUrl, editHref: buildPhotosEditHref(2) },
        { label: t("driversLicense"), url: application?.driversLicenseUrl ?? null, editHref: buildPhotosEditHref(3) },
      ];
    }
    return [
      { label: t("selfie"), url: user.selfieUrl, editHref: buildPhotosEditHref(0) },
      { label: t("passport"), url: user.documentFrontUrl, editHref: buildPhotosEditHref(1) },
      { label: t("driversLicense"), url: application?.driversLicenseUrl ?? null, editHref: buildPhotosEditHref(2) },
    ];
  }, [user, application, isCitizen, kzElectronic, t, buildPhotosEditHref]);

  const formatDate = (iso: string | null) => {
    if (!iso) return null;
    const d = iso.slice(0, 10);
    const [y, m, day] = d.split("-");
    return `${day}.${m}.${y}`;
  };

  if (loading) {
    return (
      <div className={styles.container}>
        {topSlot}
        <div className={styles.loadingWrapper}>
          <div className={styles.spinner} />
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      {topSlot}
      <div className={styles.content}>
        <h1 className={styles.headline}>{t("title")}</h1>
        <p className={styles.subtitle}>{t("subtitle")}</p>

        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>{t("photosSection")}</h2>
          </div>
          <DocumentGrid
            documents={photoDocuments}
            noPhotoText={t("noPhoto")}
            pdfPreviewError={t("pdfPreviewError")}
            openPdfLabel={t("openPdf")}
            editLabel={t("edit")}
          />
        </section>

        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>{t("infoSection")}</h2>
            <button
              type="button"
              className={styles.editBtn}
              onClick={() => router.push(informationsPath)}
            >
              <Pencil size={16} />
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
          {(() => {
            // Превентивная подсказка: если бонус заведомо не выдадут — сразу
            // объясняем почему. После клика её заменяет bonusHint с реальным
            // результатом claim'а.
            const hint =
              bonusHint ??
              (bonus && bonus.granted
                ? ({
                    kind: "warn",
                    text: t("bonusAlreadyGranted"),
                  } as const)
                : bonus && bonus.windowExpired
                  ? ({
                      kind: "warn",
                      text: t("bonusWindowExpired", {
                        hours: bonus.windowHours,
                      }),
                    } as const)
                  : null);
            if (!hint) return null;
            return (
              <p
                className={`${styles.bonusHint} ${
                  hint.kind === "success"
                    ? styles.bonusHintSuccess
                    : styles.bonusHintWarn
                }`}
                role="status"
                aria-live="polite"
              >
                {hint.text}
              </p>
            );
          })()}
          <button
            type="button"
            className={styles.viewCarsBtn}
            disabled={claimingBonus}
            onClick={handlePrimaryAction}
          >
            {claimingBonus
              ? "…"
              : bonusClaimable
                ? t("claimBonusTenge")
                : t("claimBonusGo")}
          </button>
        </div>
      </div>
    </div>
  );
}
