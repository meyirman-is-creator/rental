"use client";

import React from "react";
import { useTranslations } from "next-intl";
import {
  MdBadge,
  MdCalendarToday,
  MdCheck,
  MdDescription,
  MdPhone,
} from "react-icons/md";
import { formatDateDisplay } from "@/shared/lib/format-date";
import { formatPhoneDisplay } from "@/shared/lib/format-phone";
import type {
  GuarantorContractStatusDto,
  GuarantorContractType,
  GuarantorPartyDto,
} from "@/entities/client/guarantor";
import { PartyAvatar } from "../../party-avatar";
import styles from "./person-card.module.scss";

interface PersonCardProps {
  person: GuarantorPartyDto;
  contract: GuarantorContractStatusDto;
  createdAt: string;
  inactive?: boolean;
  onOpenDoc?: (contractType: GuarantorContractType) => void;
}

export function PersonCard({
  person,
  contract,
  createdAt,
  inactive,
  onOpenDoc,
}: PersonCardProps) {
  const t = useTranslations("clientGuarantor.personCard");
  const fullName =
    [person.last_name, person.first_name].filter(Boolean).join(" ") ||
    person.full_name ||
    formatPhoneDisplay(person.phone);

  return (
    <div className={`${styles.card} ${inactive ? styles.cardInactive : ""}`}>
      <div className={styles.head}>
        <PartyAvatar
          firstName={person.first_name}
          lastName={person.last_name}
          seed={person.id}
        />
        <div className={styles.headBody}>
          <div className={styles.name}>{fullName}</div>
          {person.iin && (
            <div className={styles.metaRow}>
              <MdBadge size={14} aria-hidden />
              <span className={styles.tabular}>
                {t("iin")}: {person.iin}
              </span>
            </div>
          )}
          <div className={styles.metaRow}>
            <MdPhone size={14} aria-hidden />
            <span>{formatPhoneDisplay(person.phone)}</span>
          </div>
        </div>
        {inactive && <span className={styles.badge}>{t("inactive")}</span>}
      </div>

      <div className={styles.chips}>
        <Chip
          icon={<MdCalendarToday size={14} aria-hidden />}
          text={`${t("addedOn")}: ${formatDateDisplay(createdAt)}`}
        />
        <ContractChip
          ok={contract.guarantor_contract_signed}
          okText={t("guarantorContractSigned")}
          missingText={t("guarantorContractMissing")}
          onClick={
            contract.guarantor_contract_signed && onOpenDoc
              ? () => onOpenDoc("guarantor_contract")
              : undefined
          }
        />
        <ContractChip
          ok={contract.main_contract_signed}
          okText={t("mainContractSigned")}
          missingText={t("mainContractMissing")}
          onClick={
            contract.main_contract_signed && onOpenDoc
              ? () => onOpenDoc("guarantor_main_contract")
              : undefined
          }
        />
      </div>
    </div>
  );
}

interface ChipProps {
  icon: React.ReactNode;
  text: string;
  onClick?: () => void;
}

function Chip({ icon, text, onClick }: ChipProps) {
  const interactive = !!onClick;
  if (interactive) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`${styles.chip} ${styles.chipInteractive}`}
      >
        {icon}
        <span>{text}</span>
      </button>
    );
  }
  return (
    <span className={styles.chip}>
      {icon}
      <span>{text}</span>
    </span>
  );
}

interface ContractChipProps {
  ok: boolean;
  okText: string;
  missingText: string;
  onClick?: () => void;
}

function ContractChip({ ok, okText, missingText, onClick }: ContractChipProps) {
  const text = ok ? okText : missingText;
  const interactive = ok && !!onClick;
  return (
    <Chip
      icon={
        <MdDescription
          size={14}
          aria-hidden
          className={ok ? styles.iconOk : styles.iconMissing}
        />
      }
      text={text}
      onClick={interactive ? onClick : undefined}
    />
  );
}

export { ContractChip };

interface OkBadgeProps {
  label: string;
}

export function OkBadge({ label }: OkBadgeProps) {
  return (
    <span className={styles.okBadge} aria-label={label}>
      <MdCheck size={12} aria-hidden />
    </span>
  );
}
