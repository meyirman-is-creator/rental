"use client";

import React, { type ReactNode } from "react";
import { useTranslations } from "next-intl";
import {
  CalendarDays,
  IdCard,
  Mail,
  Phone,
  ShieldCheck,
  User as UserIcon,
} from "lucide-react";
import type {
  MechanicProfileContacts,
  MechanicProfileDocuments,
  MechanicProfileIdentity,
} from "@/entities/mechanic/profile";
import { formatDateDisplay } from "@/shared/lib/format-date";
import { formatPhoneDisplay } from "@/shared/lib/format-phone";
import styles from "./mechanic-profile-info-card.module.scss";

interface MechanicProfileInfoCardProps {
  identity: MechanicProfileIdentity;
  contacts: MechanicProfileContacts;
  documents: MechanicProfileDocuments;
}

interface FieldRowProps {
  icon: ReactNode;
  label: string;
  value: string;
  filled: boolean;
  trailing?: ReactNode;
}

function FieldRow({ icon, label, value, filled, trailing }: FieldRowProps) {
  return (
    <div className={styles.row}>
      <span className={styles.rowIcon} aria-hidden>
        {icon}
      </span>
      <span className={styles.rowBody}>
        <span className={styles.rowLabel}>{label}</span>
        <span
          className={`${styles.rowValue} ${filled ? "" : styles.rowValueEmpty}`}
        >
          {value}
        </span>
      </span>
      {trailing ? <span className={styles.rowTrailing}>{trailing}</span> : null}
    </div>
  );
}

export function MechanicProfileInfoCard({
  identity,
  contacts,
  documents,
}: MechanicProfileInfoCardProps) {
  const t = useTranslations("mechanicProfile");

  const fullName =
    identity.fullName ||
    [identity.lastName, identity.firstName, identity.middleName]
      .filter((p) => p && p.trim())
      .join(" ");

  const notFilled = t("fields.notFilled");
  const phoneFormatted = formatPhoneDisplay(contacts.phoneNumber);
  const birthFormatted = formatDateDisplay(documents.birthDate);

  return (
    <section className={styles.card}>
      <h3 className={styles.cardTitle}>{t("fields.title")}</h3>

      <FieldRow
        icon={<UserIcon size={16} strokeWidth={1.8} />}
        label={t("fields.fullName")}
        value={fullName || notFilled}
        filled={!!fullName}
      />

      <FieldRow
        icon={<Phone size={16} strokeWidth={1.8} />}
        label={t("fields.phone")}
        value={phoneFormatted || notFilled}
        filled={!!phoneFormatted}
      />

      <FieldRow
        icon={<Mail size={16} strokeWidth={1.8} />}
        label={t("fields.email")}
        value={contacts.email || notFilled}
        filled={!!contacts.email}
        trailing={
          contacts.email && contacts.isVerifiedEmail ? (
            <span className={styles.verifiedPill}>
              <ShieldCheck size={11} strokeWidth={2.4} aria-hidden />
              {t("fields.emailVerified")}
            </span>
          ) : null
        }
      />

      <FieldRow
        icon={<CalendarDays size={16} strokeWidth={1.8} />}
        label={t("fields.birthDate")}
        value={birthFormatted || notFilled}
        filled={!!birthFormatted}
      />

      <FieldRow
        icon={<IdCard size={16} strokeWidth={1.8} />}
        label={documents.iin ? t("fields.iin") : t("fields.passportNumber")}
        value={documents.iin || documents.passportNumber || notFilled}
        filled={!!(documents.iin || documents.passportNumber)}
      />
    </section>
  );
}
