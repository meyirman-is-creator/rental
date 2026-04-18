"use client";

import React from "react";
import { useTranslations } from "next-intl";
import type { User } from "@/entities/auth";
import { formatDateDisplay } from "@/shared/lib/format-date";
import { formatPhoneDisplay } from "@/shared/lib/format-phone";
import styles from "./personal-info.module.scss";

export interface PersonalInfoProps {
  user: User;
  fullName: string;
}

export function PersonalInfo({ user, fullName }: PersonalInfoProps) {
  const t = useTranslations("clientProfile");

  return (
    <>
      <section className={styles.card}>
        <div className={styles.field}>
          <span className={styles.fieldLabel}>{t("fields.fullName")}</span>
          <span className={styles.fieldValue}>
            {fullName || t("fields.notFilled")}
          </span>
        </div>
      </section>

      <section className={styles.card}>
        <div className={styles.field}>
          <span className={styles.fieldLabel}>{t("fields.email")}</span>
          <span className={styles.fieldValue}>
            {user.email || t("fields.notFilled")}
          </span>
        </div>
      </section>

      <section className={`${styles.card} ${styles.cardRow}`}>
        <div className={`${styles.field} ${styles.fieldHalf}`}>
          <span className={styles.fieldLabel}>{t("fields.phone")}</span>
          <span className={styles.fieldValue}>
            {formatPhoneDisplay(user.phone) || t("fields.notFilled")}
          </span>
        </div>
        <div className={styles.fieldDivider} aria-hidden />
        <div className={`${styles.field} ${styles.fieldHalf}`}>
          <span className={styles.fieldLabel}>{t("fields.birthDate")}</span>
          <span className={styles.fieldValue}>
            {formatDateDisplay(user.birthDate) || t("fields.notFilled")}
          </span>
        </div>
      </section>

      {(user.iin || user.passportNumber) && (
        <section className={styles.card}>
          <div className={styles.field}>
            <span className={styles.fieldLabel}>
              {user.iin ? t("fields.iin") : t("fields.passportNumber")}
            </span>
            <span className={styles.fieldValue}>
              {user.iin || user.passportNumber || t("fields.notFilled")}
            </span>
          </div>
        </section>
      )}
    </>
  );
}
