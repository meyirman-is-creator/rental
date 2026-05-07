"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { PiImageSquareDuotone } from "react-icons/pi";
import { getImageUrl } from "@/shared/utils/imageUtils";
import type { User } from "@/entities/auth/me";
import styles from "./mechanic-profile-view.module.scss";

function fullName(u: User): string {
  return [u.lastName, u.firstName, u.middleName].filter(Boolean).join(" ") || "—";
}

function autoClassValue(u: User): string {
  if (!u.autoClass) return "—";
  try {
    const parsed = JSON.parse(u.autoClass);
    if (Array.isArray(parsed)) return parsed.join(", ");
  } catch {
    /* fall through */
  }
  return u.autoClass;
}

interface DocItem {
  label: string;
  url: string | null;
}

export function MechanicProfileView({ user }: { user: User }) {
  const t = useTranslations("mechanicProfile");

  const docs: DocItem[] = [
    {
      label: t("documents.idCard"),
      url: user.documentFrontUrl,
    },
    {
      label: t("documents.driversLicense"),
      url: null,
    },
    {
      label: t("documents.selfie"),
      url: user.selfieUrl,
    },
  ];

  return (
    <div className={styles.wrapper}>
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>{t("title")}</h2>
        <div className={styles.row}>
          <span className={styles.rowLabel}>{t("fields.fullName")}</span>
          <span className={styles.rowValue}>{fullName(user)}</span>
        </div>
        <div className={styles.row}>
          <span className={styles.rowLabel}>{t("fields.phone")}</span>
          <span className={styles.rowValue}>{user.phone ?? "—"}</span>
        </div>
        <div className={styles.row}>
          <span className={styles.rowLabel}>{t("fields.email")}</span>
          <span className={styles.rowValue}>{user.email ?? "—"}</span>
        </div>
        <div className={styles.row}>
          <span className={styles.rowLabel}>{t("fields.iin")}</span>
          <span className={styles.rowValue}>{user.iin ?? "—"}</span>
        </div>
        <div className={styles.row}>
          <span className={styles.rowLabel}>{t("fields.birthDate")}</span>
          <span className={styles.rowValue}>{user.birthDate ?? "—"}</span>
        </div>
        <div className={styles.row}>
          <span className={styles.rowLabel}>{t("fields.autoClass")}</span>
          <span className={styles.rowValue}>{autoClassValue(user)}</span>
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>{t("documents.title")}</h2>
        <div className={styles.docGrid}>
          {docs.map((doc) => {
            const src = getImageUrl(doc.url);
            return (
              <div key={doc.label} className={styles.doc}>
                <div className={styles.docThumb}>
                  {src ? (
                    <Image
                      src={src}
                      alt=""
                      width={240}
                      height={180}
                      className={styles.docThumbImg}
                      unoptimized
                      sizes="240px"
                    />
                  ) : (
                    <PiImageSquareDuotone size={32} aria-hidden />
                  )}
                </div>
                <span className={styles.docLabel}>{doc.label}</span>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
