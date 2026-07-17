"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import {
  PiXBold,
  PiCopyDuotone,
  PiShieldStarDuotone,
  PiAmbulanceDuotone,
  PiPhoneDuotone,
  PiTelegramLogoDuotone,
  PiWhatsappLogoDuotone,
  PiEnvelopeDuotone,
  PiCaretRightBold,
  PiSunDuotone,
  PiMoonDuotone,
  PiArrowCounterClockwiseBold,
} from "react-icons/pi";
import { useTheme } from "@/shared/lib/theme";
import {
  LOCALE_LABELS,
  getStoredLocale,
  hasManualLocaleChoice,
  resetLocaleToAuto,
  setLocale,
} from "@/shared/lib/locale";
import { locales, type Locale } from "@/i18n/config";
import styles from "./mechanic-support.module.scss";

const EMAIL = "team@azvmotors.kz";
const WHATSAPP_PHONE = "77066070006";

interface SupportItem {
  label: string;
  href: string;
  icon: React.ReactNode;
}

interface MechanicSupportProps {
  open: boolean;
  onClose: () => void;
}

const LOCALE_SHORT: Record<Locale, string> = {
  ru: "RU",
  kz: "KZ",
  en: "EN",
  zh: "中",
};

export function MechanicSupport({ open, onClose }: MechanicSupportProps) {
  const t = useTranslations("common.mechanic.support");
  const tActions = useTranslations("common.actions");
  const [copied, setCopied] = useState(false);
  const { resolved, setMode } = useTheme();

  if (!open) return null;

  const currentLocale = getStoredLocale();
  const isManual = hasManualLocaleChoice();

  const items: SupportItem[] = [
    {
      label: t("police"),
      href: "tel:102",
      icon: <PiShieldStarDuotone size={22} />,
    },
    {
      label: t("ambulance"),
      href: "tel:103",
      icon: <PiAmbulanceDuotone size={22} />,
    },
    {
      label: t("techSupport"),
      href: "tel:+77066070006",
      icon: <PiPhoneDuotone size={22} />,
    },
  ];

  const telegram: SupportItem = {
    label: t("telegram"),
    href: "https://t.me/azvmotorsbot",
    icon: <PiTelegramLogoDuotone size={22} />,
  };

  const whatsapp: SupportItem = {
    label: t("whatsapp"),
    href: `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(t("whatsappMessage"))}`,
    icon: <PiWhatsappLogoDuotone size={22} />,
  };

  const handleCopyEmail = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    navigator.clipboard.writeText(EMAIL).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    });
  };

  const handleLocaleChange = (loc: Locale) => {
    if (loc === currentLocale) return;
    setLocale(loc);
  };

  return (
    <div className={styles.backdrop} onClick={onClose}>
      <div
        className={styles.sheet}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        <div className={styles.sheetTop}>
          <div className={styles.dragHandle} aria-hidden />
        </div>
        <div className={styles.header}>
          <h2 className={styles.title}>{t("title")}</h2>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            aria-label={tActions("close")}
          >
            <PiXBold size={20} />
          </button>
        </div>

        <div className={styles.quickRow}>
          <div
            className={styles.themeToggle}
            role="group"
            aria-label={t("themeToggle")}
          >
            <button
              type="button"
              className={`${styles.themeOption} ${resolved === "light" ? styles.themeOptionActive : ""}`}
              onClick={() => {
                if (resolved !== "light") setMode("light");
              }}
              aria-pressed={resolved === "light"}
              aria-label={t("themeLight")}
              title={t("themeLight")}
            >
              <PiSunDuotone size={18} aria-hidden />
            </button>
            <button
              type="button"
              className={`${styles.themeOption} ${resolved === "dark" ? styles.themeOptionActive : ""}`}
              onClick={() => {
                if (resolved !== "dark") setMode("dark");
              }}
              aria-pressed={resolved === "dark"}
              aria-label={t("themeDark")}
              title={t("themeDark")}
            >
              <PiMoonDuotone size={18} aria-hidden />
            </button>
          </div>
          <div
            className={styles.langStrip}
            role="group"
            aria-label={t("language")}
          >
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
                aria-label={tActions("resetLanguage")}
                title={tActions("resetLanguage")}
              >
                <PiArrowCounterClockwiseBold size={16} aria-hidden />
              </button>
            )}
          </div>
        </div>

        <div className={styles.body}>
          {items.map((item) => (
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
              <PiCaretRightBold
                size={16}
                className={styles.itemArrow}
                aria-hidden
              />
            </a>
          ))}

          <div className={styles.item}>
            <span className={styles.itemIcon}>
              <PiEnvelopeDuotone size={22} />
            </span>
            <a href={`mailto:${EMAIL}`} className={styles.itemLabelLink}>
              {t("email")}
            </a>
            <button
              type="button"
              className={styles.copyBtn}
              onClick={handleCopyEmail}
              aria-label={t("copyEmail")}
              title={t("copyEmail")}
            >
              <PiCopyDuotone size={20} />
              {copied ? (
                <span className={styles.copyHint}>{t("copied")}</span>
              ) : null}
            </button>
          </div>

          <a
            href={whatsapp.href}
            className={styles.item}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span className={styles.itemIcon}>{whatsapp.icon}</span>
            <span className={styles.itemLabel}>{whatsapp.label}</span>
            <PiCaretRightBold
              size={16}
              className={styles.itemArrow}
              aria-hidden
            />
          </a>

          <a
            href={telegram.href}
            className={styles.item}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span className={styles.itemIcon}>{telegram.icon}</span>
            <span className={styles.itemLabel}>{telegram.label}</span>
            <PiCaretRightBold
              size={16}
              className={styles.itemArrow}
              aria-hidden
            />
          </a>
        </div>

        <button type="button" className={styles.doneBtn} onClick={onClose}>
          {t("understand")}
        </button>
      </div>
    </div>
  );
}
