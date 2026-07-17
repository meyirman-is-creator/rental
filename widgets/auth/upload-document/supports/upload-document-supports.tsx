"use client";

import React, { useState } from "react";
import {
  Headphones,
  X,
  ShieldAlert,
  HeartPulse,
  Phone,
  Send,
  MessageCircle,
  Mail,
  Copy,
  ChevronRight,
  Sun,
  Moon,
  RotateCcw,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { useTheme } from "@/shared/lib/theme";
import {
  getStoredLocale,
  hasManualLocaleChoice,
  resetLocaleToAuto,
  setLocale,
  LOCALE_LABELS,
} from "@/shared/lib/locale";
import { locales, type Locale } from "@/i18n/config";
import styles from "./upload-document-supports.module.scss";

const EMAIL = "team@azvmotors.kz";
const WHATSAPP_PHONE = "77066070006";

const LOCALE_SHORT: Record<Locale, string> = {
  ru: "RU",
  kz: "KZ",
  en: "EN",
  zh: "中",
};

interface SupportItem {
  label: string;
  href: string;
  icon: React.ReactNode;
}

function useSupportItems(t: ReturnType<typeof useTranslations>): SupportItem[] {
  return [
    {
      label: t("supports.police"),
      href: "tel:102",
      icon: <ShieldAlert size={20} strokeWidth={2} aria-hidden />,
    },
    {
      label: t("supports.ambulance"),
      href: "tel:103",
      icon: <HeartPulse size={20} strokeWidth={2} aria-hidden />,
    },
    {
      label: t("supports.techSupport"),
      href: "tel:+77066070006",
      icon: <Phone size={20} strokeWidth={2} aria-hidden />,
    },
    {
      label: t("supports.whatsapp"),
      href: `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(t("supports.whatsappMessage"))}`,
      icon: <MessageCircle size={20} strokeWidth={2} aria-hidden />,
    },
    {
      label: t("supports.telegram"),
      href: "https://t.me/azvmotorsbot",
      icon: <Send size={20} strokeWidth={2} aria-hidden />,
    },
  ];
}

export function UploadDocumentSupports({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const t = useTranslations("clientMap");
  const tCommon = useTranslations("common.actions");
  const [copied, setCopied] = useState(false);
  const { resolved, setMode } = useTheme();
  const supportItems = useSupportItems(t);

  const currentLocale = getStoredLocale();
  const isManual = hasManualLocaleChoice();

  const handleCopyEmail = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    navigator.clipboard.writeText(EMAIL).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  };

  const handleLocaleChange = (loc: Locale) => {
    if (loc === currentLocale) return;
    setLocale(loc);
  };

  if (!open) return null;

  const callItems = supportItems.slice(0, 3);
  const externalItems = supportItems.slice(3);

  return (
    <div className={styles.backdrop} onClick={onClose}>
      <div className={styles.sheet} onClick={(e) => e.stopPropagation()}>
        <div className={styles.handle} aria-hidden />

        <div className={styles.header}>
          <div className={styles.titleWrap}>
            <span className={styles.titleIcon}>
              <Headphones size={20} strokeWidth={2} aria-hidden />
            </span>
            <h2 className={styles.title}>{t("supports.title")}</h2>
          </div>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            aria-label={tCommon("close")}
          >
            <X size={20} strokeWidth={2.2} aria-hidden />
          </button>
        </div>

        <div className={styles.quickRow}>
          <div
            className={styles.themeToggle}
            role="group"
            aria-label={t("supports.themeToggle")}
          >
            <button
              type="button"
              className={`${styles.themeOption} ${resolved === "light" ? styles.themeOptionActive : ""}`}
              onClick={() => {
                if (resolved !== "light") setMode("light");
              }}
              aria-pressed={resolved === "light"}
              aria-label={t("supports.themeLight")}
              title={t("supports.themeLight")}
            >
              <Sun size={18} strokeWidth={2} aria-hidden />
            </button>
            <button
              type="button"
              className={`${styles.themeOption} ${resolved === "dark" ? styles.themeOptionActive : ""}`}
              onClick={() => {
                if (resolved !== "dark") setMode("dark");
              }}
              aria-pressed={resolved === "dark"}
              aria-label={t("supports.themeDark")}
              title={t("supports.themeDark")}
            >
              <Moon size={18} strokeWidth={2} aria-hidden />
            </button>
          </div>
          <div className={styles.langStrip} role="group" aria-label="Language">
            {locales.map((loc) => (
              <button
                key={loc}
                type="button"
                className={`${styles.langChip} ${loc === currentLocale ? styles.langChipActive : ""}`}
                onClick={() => handleLocaleChange(loc)}
                aria-label={LOCALE_LABELS[loc]}
                aria-pressed={loc === currentLocale}
                title={LOCALE_LABELS[loc]}
              >
                {LOCALE_SHORT[loc]}
              </button>
            ))}
            {isManual && (
              <button
                type="button"
                className={styles.langReset}
                onClick={resetLocaleToAuto}
                aria-label={tCommon("resetLanguage")}
                title={tCommon("resetLanguage")}
              >
                <RotateCcw size={16} strokeWidth={2} aria-hidden />
              </button>
            )}
          </div>
        </div>

        <div className={styles.body}>
          {callItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className={styles.item}
              target={item.href.startsWith("http") ? "_blank" : undefined}
              rel={
                item.href.startsWith("http")
                  ? "noopener noreferrer"
                  : undefined
              }
            >
              <span className={styles.itemIcon}>{item.icon}</span>
              <span className={styles.itemLabel}>{item.label}</span>
              <ChevronRight
                size={18}
                strokeWidth={2}
                className={styles.itemArrow}
                aria-hidden
              />
            </a>
          ))}

          <div className={`${styles.item} ${styles.itemEmail}`}>
            <span className={styles.itemIcon}>
              <Mail size={20} strokeWidth={2} aria-hidden />
            </span>
            <a href={`mailto:${EMAIL}`} className={styles.itemEmailLink}>
              {t("supports.email")}
            </a>
            <button
              type="button"
              className={styles.copyBtn}
              onClick={handleCopyEmail}
              aria-label={t("supports.copyEmail")}
              title={t("supports.copyEmail")}
            >
              <Copy size={18} strokeWidth={2} aria-hidden />
              {copied && (
                <span className={styles.copyHint}>{t("supports.copied")}</span>
              )}
            </button>
          </div>

          {externalItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className={styles.item}
              target={item.href.startsWith("http") ? "_blank" : undefined}
              rel={
                item.href.startsWith("http")
                  ? "noopener noreferrer"
                  : undefined
              }
            >
              <span className={styles.itemIcon}>{item.icon}</span>
              <span className={styles.itemLabel}>{item.label}</span>
              <ChevronRight
                size={18}
                strokeWidth={2}
                className={styles.itemArrow}
                aria-hidden
              />
            </a>
          ))}
        </div>

        <button type="button" className={styles.doneBtn} onClick={onClose}>
          {t("supports.understand")}
        </button>
      </div>
    </div>
  );
}
