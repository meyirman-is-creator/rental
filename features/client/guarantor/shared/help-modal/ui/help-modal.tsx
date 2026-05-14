"use client";

import React, { useEffect } from "react";
import { createPortal } from "react-dom";
import { useTranslations } from "next-intl";
import { X } from "lucide-react";
import styles from "./help-modal.module.scss";

interface HelpModalProps {
  onClose: () => void;
}

export function HelpModal({ onClose }: HelpModalProps) {
  const t = useTranslations("clientGuarantor.help");

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose]);

  const definitionItems = t.raw("definitionItems") as string[];
  const sections = t.raw("sections") as { title: string; text: string }[];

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
          <span className={styles.headerSpacer} aria-hidden />
          <h2 className={styles.title}>{t("title")}</h2>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            aria-label={t("close")}
          >
            <X size={18} strokeWidth={1.8} aria-hidden />
          </button>
        </header>

        <div className={styles.body}>
          <BulletTitle text={t("definitionTitle")} />
          <p className={styles.lead}>{t("definitionLead")}</p>
          <ol className={styles.list}>
            {definitionItems.map((item, i) => (
              <li key={i} className={styles.listItem}>
                {item}
              </li>
            ))}
          </ol>

          <BulletTitle text={t("sectionsTitle")} />
          {sections.map((s, i) => (
            <div key={i} className={styles.sectionCard}>
              <strong className={styles.sectionCardTitle}>{s.title}</strong>{" "}
              {s.text}
            </div>
          ))}

          <button type="button" className={styles.cta} onClick={onClose}>
            {t("cta")}
          </button>
        </div>
      </div>
    </div>
  );

  return typeof document !== "undefined"
    ? createPortal(content, document.body)
    : null;
}

function BulletTitle({ text }: { text: string }) {
  return (
    <div className={styles.bulletTitle}>
      <span className={styles.bullet} />
      <span>{text}</span>
    </div>
  );
}
