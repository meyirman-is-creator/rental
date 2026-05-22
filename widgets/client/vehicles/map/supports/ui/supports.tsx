"use client";

import React, { useState } from "react";
import { MdClose, MdContentCopy } from "react-icons/md";
import { useTranslations } from "next-intl";
import styles from "@/page-layers/client/vehicles/map/ui/client-map-page.module.scss";

const EMAIL = "team@azvmotors.kz";

function useSupportItems(t: ReturnType<typeof useTranslations>) {
  return [
    {
      label: t("supports.police"),
      href: "tel:102",
      icon: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
          <path
            d="M12 2C7.58 2 4 5.58 4 10c0 5.25 8 12 8 12s8-6.75 8-12c0-4.42-3.58-8-8-8zm0 11a3 3 0 110-6 3 3 0 010 6z"
            fill="currentColor"
          />
        </svg>
      ),
    },
    {
      label: t("supports.ambulance"),
      href: "tel:103",
      icon: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
          <path
            d="M19 3H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2V5a2 2 0 00-2-2zm-2 10h-4v4h-2v-4H7v-2h4V7h2v4h4v2z"
            fill="currentColor"
          />
        </svg>
      ),
    },
    {
      label: t("supports.techSupport"),
      href: "tel:+77066070006",
      icon: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
          <path
            d="M6.62 10.79a15.05 15.05 0 006.59 6.59l2.2-2.2a1 1 0 011.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 011 1V20a1 1 0 01-1 1A17 17 0 013 4a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.2 2.46.57 3.58a1 1 0 01-.24 1.01l-2.21 2.2z"
            fill="currentColor"
          />
        </svg>
      ),
    },
    {
      label: t("supports.telegram"),
      href: "https://t.me/azvmotorsbot",
      icon: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
          <path
            d="M9.78 18.65l.28-4.23 7.68-6.92c.34-.31-.07-.46-.52-.19L7.74 13.3 3.64 12c-.88-.25-.89-.86.2-1.3l15.97-6.16c.73-.33 1.43.18 1.15 1.3l-2.72 12.81c-.19.91-.74 1.13-1.5.71L12.6 16.3l-1.99 1.93c-.23.23-.42.42-.83.42z"
            fill="currentColor"
          />
        </svg>
      ),
    },
  ];
}

export function ClientMapSupports({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const t = useTranslations("clientMap");
  const tCommon = useTranslations("common.actions");
  const [copied, setCopied] = useState(false);
  const supportItems = useSupportItems(t);

  const handleCopyEmail = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    navigator.clipboard.writeText(EMAIL).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  };

  if (!open) return null;

  return (
    <div className={styles.supportBackdrop} onClick={onClose}>
      <div
        className={styles.supportSheet}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={styles.supportHeader}>
          <h2 className={styles.supportTitle}>{t("supports.title")}</h2>
          <button
            type="button"
            className={styles.supportClose}
            onClick={onClose}
            aria-label={tCommon("close")}
          >
            <MdClose size={22} />
          </button>
        </div>

        <div className={styles.supportBody}>
          {supportItems.slice(0, 3).map((item) => (
            <a
              key={item.href}
              href={item.href}
              className={styles.supportItem}
              target={item.href.startsWith("http") ? "_blank" : undefined}
              rel={
                item.href.startsWith("http")
                  ? "noopener noreferrer"
                  : undefined
              }
            >
              <span className={styles.supportItemIcon}>{item.icon}</span>
              <span className={styles.supportItemLabel}>{item.label}</span>
              <svg
                className={styles.supportItemArrow}
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
              >
                <path
                  d="M9 6l6 6-6 6"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </a>
          ))}

          <div className={styles.supportItem}>
            <span className={styles.supportItemIcon}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                <path
                  d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"
                  fill="currentColor"
                />
              </svg>
            </span>
            <a
              href={`mailto:${EMAIL}`}
              className={styles.supportItemLabelLink}
            >
              {t("supports.email")}
            </a>
            <button
              type="button"
              className={styles.supportCopyBtn}
              onClick={handleCopyEmail}
              aria-label={t("supports.copyEmail")}
              title={t("supports.copyEmail")}
            >
              <MdContentCopy size={20} />
              {copied && (
                <span className={styles.supportCopyHint}>{t("supports.copied")}</span>
              )}
            </button>
          </div>

          {supportItems.slice(3).map((item) => (
            <a
              key={item.href}
              href={item.href}
              className={styles.supportItem}
              target={item.href.startsWith("http") ? "_blank" : undefined}
              rel={
                item.href.startsWith("http")
                  ? "noopener noreferrer"
                  : undefined
              }
            >
              <span className={styles.supportItemIcon}>{item.icon}</span>
              <span className={styles.supportItemLabel}>{item.label}</span>
              <svg
                className={styles.supportItemArrow}
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
              >
                <path
                  d="M9 6l6 6-6 6"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </a>
          ))}
        </div>

        <button
          type="button"
          className={styles.supportDoneBtn}
          onClick={onClose}
        >
          {t("supports.understand")}
        </button>
      </div>
    </div>
  );
}
