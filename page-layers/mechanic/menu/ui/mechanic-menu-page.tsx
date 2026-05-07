"use client";

import { useMemo } from "react";
import {
  PiClipboardTextDuotone,
  PiBookOpenDuotone,
  PiSignOutDuotone,
  PiBellDuotone,
} from "react-icons/pi";
import { useLocale, useTranslations } from "next-intl";
import { locales, type Locale } from "@/i18n/config";
import { setLocale } from "@/shared/lib/locale";
import { useLogout } from "@/features/auth/logout";
import { useAppSelector } from "@/shared/lib/hooks";
import { selectUser } from "@/entities/auth/session";
import type { User } from "@/entities/auth/me";
import { useMechanicHeaderTitle } from "@/features/mechanic/shared";
import {
  MechanicLanguageSwitcher,
  MechanicMenuList,
  MechanicProfileCard,
  type MechanicMenuListItem,
} from "@/widgets/mechanic/menu";
import styles from "./mechanic-menu-page.module.scss";

function displayUserName(user: User | null): string {
  if (!user) return "—";
  const parts = [user.firstName, user.lastName].filter(Boolean);
  if (parts.length) return parts.join(" ");
  return user.phone ?? user.email ?? "—";
}

function getInitials(user: User | null): string {
  if (!user) return "";
  const first = user.firstName?.[0] ?? "";
  const last = user.lastName?.[0] ?? "";
  return `${first}${last}`.toUpperCase();
}

export function MechanicMenuPage() {
  const t = useTranslations("common.mechanic.menu");
  const tNav = useTranslations("common.mechanic.nav");
  const currentLocale = useLocale() as Locale;
  const logout = useLogout();
  const user = useAppSelector(selectUser);

  useMechanicHeaderTitle(tNav("menu"));

  const handleLocaleChange = (locale: Locale) => {
    if (locale !== currentLocale) setLocale(locale);
  };

  const menuItems = useMemo<MechanicMenuListItem[]>(() => {
    const unread = user?.unreadNotificationsCount ?? 0;

    return [
      {
        label: t("inspections"),
        href: "/mechanic/inspections",
        icon: <PiClipboardTextDuotone size={22} />,
      },
      {
        label: t("notifications"),
        href: "/mechanic/notifications",
        icon: <PiBellDuotone size={22} />,
        trailing:
          unread > 0 ? (
            <span className={styles.notificationsTrailing}>
              {t("notificationsNew")} {unread}
            </span>
          ) : undefined,
      },
      {
        label: t("rules"),
        href: "/mechanic/terms",
        icon: <PiBookOpenDuotone size={22} />,
      },
    ];
  }, [user, t]);

  const subtitle = user?.phone || user?.email || "";

  return (
    <div className={styles.wrapper}>
      <MechanicProfileCard
        href="/mechanic/profile"
        profileLabel={t("myProfile")}
        displayName={displayUserName(user)}
        subtitle={subtitle}
        initials={getInitials(user)}
        selfieUrl={user?.selfieUrl}
      />

      <MechanicLanguageSwitcher
        locales={locales}
        currentLocale={currentLocale}
        sectionTitle={t("language")}
        onLocaleChange={handleLocaleChange}
      />

      <MechanicMenuList items={menuItems} />

      <button
        type="button"
        className={styles.logoutBtn}
        onClick={() => logout()}
      >
        <PiSignOutDuotone size={22} />
        <span>{t("logout")}</span>
      </button>
    </div>
  );
}
