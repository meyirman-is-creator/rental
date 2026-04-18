"use client";

import React, { useLayoutEffect } from "react";
import Link from "next/link";
import {
  MdChevronRight,
  MdPerson,
  MdDirectionsCar,
  MdVerifiedUser,
  MdHeadsetMic,
  MdGavel,
  MdHistory,
  MdLogout,
} from "react-icons/md";
import { useTranslations, useLocale } from "next-intl";
import { locales, type Locale } from "@/i18n/config";
import { setLocale, LOCALE_LABELS } from "@/shared/lib/locale";
import { useLogout } from "@/features/auth/logout";
import { useAppSelector } from "@/shared/lib/hooks";
import { selectUser } from "@/entities/auth/model/selectors";
import type { User } from "@/entities/auth";
import { useClientAppHeader } from "@/shared/lib/client-app-header";
import styles from "./client-menu-page.module.scss";

const LOCALE_SHORT: Record<Locale, string> = {
  ru: "RU",
  kz: "ҚЗ",
  en: "EN",
  zh: "ZH",
};

function displayUserName(user: User | null): string {
  if (!user) return "---";
  const parts = [user.firstName, user.lastName].filter(Boolean);
  if (parts.length) return parts.join(" ");
  if (user.phone) return user.phone;
  if (user.email) return user.email;
  return "---";
}

function getInitials(user: User | null): string {
  if (!user) return "";
  const first = user.firstName?.[0] ?? "";
  const last = user.lastName?.[0] ?? "";
  return `${first}${last}`.toUpperCase();
}

export function ClientMenuPage() {
  const t = useTranslations("common");
  const currentLocale = useLocale() as Locale;
  const logout = useLogout();
  const user = useAppSelector(selectUser);
  const { setHeader } = useClientAppHeader();

  useLayoutEffect(() => {
    setHeader({ title: t("nav.menu"), left: null, right: null });
    return () => setHeader({ title: null, left: null, right: null });
  }, [t, setHeader]);

  const handleLocaleChange = (locale: Locale) => {
    if (locale !== currentLocale) setLocale(locale);
  };

  const menuItems = [
    { label: t("sidebar.trips"), icon: <MdHistory size={22} />, href: "#" },
    { label: t("sidebar.myCars"), icon: <MdDirectionsCar size={22} />, href: "#" },
    { label: t("sidebar.guarantor"), icon: <MdVerifiedUser size={22} />, href: "#" },
    { label: t("sidebar.support"), icon: <MdHeadsetMic size={22} />, href: "#" },
    { label: t("sidebar.rules"), icon: <MdGavel size={22} />, href: "#" },
  ];

  const initials = getInitials(user);
  const subtitle =
    user?.phone ||
    user?.email ||
    t("sidebar.myProfile");

  return (
    <div className={styles.wrapper}>
      <div className={styles.scroll}>
        <div className={styles.inner}>
          <Link href="/client/profile" className={styles.profileCard}>
            <div className={styles.profileAvatarWrap}>
              {user?.selfieUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={user.selfieUrl}
                  alt=""
                  className={styles.profileAvatar}
                />
              ) : (
                <span className={styles.profileAvatarFallback}>
                  {initials || <MdPerson size={26} aria-hidden />}
                </span>
              )}
            </div>
            <div className={styles.profileInfo}>
              <span className={styles.profileLabel}>{t("sidebar.myProfile")}</span>
              <span className={styles.profileName}>{displayUserName(user)}</span>
              <span className={styles.profileSubtitle}>{subtitle}</span>
            </div>
            <MdChevronRight size={22} className={styles.profileChevron} aria-hidden />
          </Link>

          <section className={styles.sectionCard}>
            <div className={styles.sectionHeader}>
              <span className={styles.sectionTitle}>{t("sidebar.language")}</span>
            </div>
            <div className={styles.langGrid}>
              {locales.map((loc) => (
                <button
                  key={loc}
                  type="button"
                  className={`${styles.langChip} ${loc === currentLocale ? styles.langChipActive : ""}`}
                  onClick={() => handleLocaleChange(loc)}
                  aria-pressed={loc === currentLocale}
                >
                  <span className={styles.langChipCode}>{LOCALE_SHORT[loc]}</span>
                  <span className={styles.langChipName}>{LOCALE_LABELS[loc]}</span>
                </button>
              ))}
            </div>
          </section>

          <nav className={styles.menuCard}>
            {menuItems.map((item) => (
              <Link key={item.label} href={item.href} className={styles.menuItem}>
                <span className={styles.menuIcon}>{item.icon}</span>
                <span className={styles.menuLabel}>{item.label}</span>
                <MdChevronRight
                  size={20}
                  className={styles.menuChevron}
                  aria-hidden
                />
              </Link>
            ))}
          </nav>

          <button
            type="button"
            className={styles.logoutBtn}
            onClick={() => logout()}
          >
            <MdLogout size={20} />
            <span>{t("sidebar.logout")}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
