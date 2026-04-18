"use client";

import React, { useLayoutEffect } from "react";
import {
  MdDirectionsCar,
  MdVerifiedUser,
  MdGavel,
  MdHistory,
  MdBlock,
  MdLogout,
} from "react-icons/md";
import { useTranslations, useLocale } from "next-intl";
import { locales, type Locale } from "@/i18n/config";
import { setLocale } from "@/shared/lib/locale";
import { useLogout } from "@/features/auth/logout";
import { useAppSelector } from "@/shared/lib/hooks";
import { selectUser } from "@/entities/auth/model/selectors";
import type { User } from "@/entities/auth";
import { useClientAppHeader } from "@/shared/lib/client-app-header";
import {
  MenuProfileCard,
  MenuLanguageSwitcher,
  MenuList,
} from "@/widgets/client/menu";
import styles from "./client-menu-page.module.scss";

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
    { label: t("sidebar.tripsOnly"), icon: <MdHistory size={22} />, href: "/client/trips" },
    { label: t("sidebar.sanctions"), icon: <MdBlock size={22} />, href: "/client/sanctions" },
    { label: t("sidebar.myCars"), icon: <MdDirectionsCar size={22} />, href: "/client/my-cars" },
    { label: t("sidebar.guarantor"), icon: <MdVerifiedUser size={22} />, href: "#" },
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
          <MenuProfileCard
            href="/client/profile"
            profileLabel={t("sidebar.myProfile")}
            displayName={displayUserName(user)}
            subtitle={subtitle}
            initials={initials}
            selfieUrl={user?.selfieUrl}
          />

          <MenuLanguageSwitcher
            locales={locales}
            currentLocale={currentLocale}
            sectionTitle={t("sidebar.language")}
            onLocaleChange={handleLocaleChange}
          />

          <MenuList items={menuItems} />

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
