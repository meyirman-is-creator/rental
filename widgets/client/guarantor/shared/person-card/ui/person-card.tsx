"use client";

import React from "react";
import { useTranslations } from "next-intl";
import {
  ArrowRight,
  IdCard,
  Calendar,
  Check,
  FileText,
  Phone,
} from "lucide-react";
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
  /**
   * Если задан и contract.fully_signed=false — снизу появляется CTA «Подписать
   * договоры». Используется только на странице my-clients (где текущий
   * пользователь сам выступает гарантом и может подписывать).
   */
  onSign?: () => void;
}

export function PersonCard({
  person,
  contract,
  createdAt,
  inactive,
  onOpenDoc,
  onSign,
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
              <IdCard size={13} strokeWidth={1.8} aria-hidden />
              <span className={styles.tabular}>
                {t("iin")}: {person.iin}
              </span>
            </div>
          )}
          <div className={styles.metaRow}>
            <Phone size={13} strokeWidth={1.8} aria-hidden />
            <span>{formatPhoneDisplay(person.phone)}</span>
          </div>
        </div>
        {inactive && <span className={styles.badge}>{t("inactive")}</span>}
      </div>

      <div className={styles.chips}>
        <Chip
          icon={<Calendar size={13} strokeWidth={1.8} aria-hidden />}
          text={`${t("addedOn")}: ${formatDateDisplay(createdAt)}`}
        />
        <ContractChip
          ok={contract.guarantor_contract_signed}
          okText={t("guarantorContractSigned")}
          missingText={t("guarantorContractMissing")}
          onClick={
            onOpenDoc ? () => onOpenDoc("guarantor_contract") : undefined
          }
        />
        <ContractChip
          ok={contract.main_contract_signed}
          okText={t("mainContractSigned")}
          missingText={t("mainContractMissing")}
          onClick={
            onOpenDoc ? () => onOpenDoc("guarantor_main_contract") : undefined
          }
        />
      </div>

      {onSign && !contract.fully_signed && !inactive && (
        <button type="button" className={styles.signCta} onClick={onSign}>
          <span>{t("signCta")}</span>
          <ArrowRight size={14} strokeWidth={1.8} aria-hidden />
        </button>
      )}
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
  /** Превью HTML с подстановкой данных доступно до подписи. */
  const interactive = !!onClick;
  return (
    <Chip
      icon={
        <FileText
          size={13}
          strokeWidth={1.8}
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
      <Check size={12} strokeWidth={2.4} aria-hidden />
    </span>
  );
}
