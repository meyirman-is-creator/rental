"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useTranslations } from "next-intl";
import { MdClose, MdPersonAddAlt } from "react-icons/md";
import type { InviteGuarantorRequestDto } from "@/entities/client/guarantor";
import styles from "./invite-guarantor-modal.module.scss";

interface InviteGuarantorModalProps {
  busy: boolean;
  error: string | null;
  onClose: () => void;
  onSubmit: (payload: InviteGuarantorRequestDto) => void;
}

function formatPhoneInput(raw: string): string {
  const d = raw.replace(/\D/g, "").slice(0, 10);
  if (d.length === 0) return "";
  let out = `(${d.slice(0, 3)}`;
  if (d.length >= 3) out += ") ";
  if (d.length >= 4) out += d.slice(3, 6);
  if (d.length >= 7) out += " - " + d.slice(6, 8);
  if (d.length >= 9) out += " - " + d.slice(8, 10);
  return out;
}

export function InviteGuarantorModal({
  busy,
  error,
  onClose,
  onSubmit,
}: InviteGuarantorModalProps) {
  const t = useTranslations("clientGuarantor.invite");
  const [phone, setPhone] = useState("");
  const [reason, setReason] = useState("");

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  const digits = phone.replace(/\D/g, "");
  const valid = digits.length === 10 && !busy;

  const handleSubmit = () => {
    if (!valid) return;
    onSubmit({ phone: `7${digits}`, reason: reason.trim() || null });
  };

  const content = (
    <div
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-label={t("title")}
      onClick={onClose}
    >
      <div className={styles.panel} onClick={(e) => e.stopPropagation()}>
        <header className={styles.header}>
          <span className={styles.iconBox} aria-hidden>
            <MdPersonAddAlt size={20} />
          </span>
          <h2 className={styles.title}>{t("title")}</h2>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            aria-label={t("close")}
          >
            <MdClose size={20} aria-hidden />
          </button>
        </header>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="invite-phone">
            {t("phoneLabel")} <span className={styles.req}>*</span>
          </label>
          <div className={styles.phoneRow}>
            <span className={styles.cc}>+7</span>
            <input
              id="invite-phone"
              type="tel"
              inputMode="numeric"
              autoComplete="tel"
              maxLength={19}
              value={formatPhoneInput(phone)}
              onChange={(e) => setPhone(e.target.value)}
              placeholder={t("phonePlaceholder")}
              className={styles.phoneInput}
              disabled={busy}
            />
          </div>
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="invite-reason">
            {t("reasonLabel")}{" "}
            <span className={styles.optional}>{t("reasonOptional")}</span>
          </label>
          <textarea
            id="invite-reason"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder={t("reasonPlaceholder")}
            rows={3}
            maxLength={500}
            className={styles.reasonInput}
            disabled={busy}
          />
        </div>

        {error && (
          <p className={styles.error} role="alert">
            {error}
          </p>
        )}

        <div className={styles.actions}>
          <button
            type="button"
            className={styles.cancelBtn}
            onClick={onClose}
            disabled={busy}
          >
            {t("cancel")}
          </button>
          <button
            type="button"
            className={styles.submitBtn}
            onClick={handleSubmit}
            disabled={!valid}
          >
            {busy ? (
              <span className={styles.spinner} aria-hidden />
            ) : (
              t("submit")
            )}
          </button>
        </div>
      </div>
    </div>
  );

  return typeof document !== "undefined"
    ? createPortal(content, document.body)
    : null;
}
