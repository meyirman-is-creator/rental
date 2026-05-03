"use client";

import React, { useLayoutEffect, useMemo } from "react";
import {
  MdDirectionsCar,
  MdVerifiedUser,
  MdGavel,
  MdHistory,
  MdLogout,
  MdAccountBalanceWallet,
  MdNotifications,
} from "react-icons/md";
import clsx from "clsx";
import { useTranslations, useLocale } from "next-intl";
import { locales, type Locale } from "@/i18n/config";
import { setLocale } from "@/shared/lib/locale";
import { useLogout } from "@/features/auth/logout";
import { useAppSelector } from "@/shared/lib/hooks";
import { selectUser } from "@/entities/auth/session";
import type { User } from "@/entities/auth/me";
import { useClientAppHeader } from "@/shared/lib/client-app-header";
import {
  MenuProfileCard,
  MenuLanguageSwitcher,
  MenuList,
  type MenuListItem,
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

function intlLocaleForApp(locale: string): string {
  if (locale === "kz") return "kk-KZ";
  if (locale === "zh") return "zh-CN";
  if (locale === "en") return "en-US";
  return "ru-KZ";
}

function formatTenge(amount: number, locale: string): string {
  const formatted = new Intl.NumberFormat(intlLocaleForApp(locale), {
    maximumFractionDigits: 0,
    useGrouping: false,
  }).format(amount);
  return `${formatted}₸`;
}

type GuarantorSidebarKey =
  | "guarantorIam"
  | "guarantorMySingular"
  | "guarantorsMine"
  | "guarantor";

function guarantorSidebarKey(user: User | null): GuarantorSidebarKey {
  const iGuarantee = user?.clientsIGuaranteeCount ?? 0;
  const forMe = user?.guarantorsForMeCount ?? 0;
  if (iGuarantee > 0) return "guarantorIam";
  if (forMe === 1) return "guarantorMySingular";
  if (forMe > 1) return "guarantorsMine";
  return "guarantor";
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

  const menuItems = useMemo((): MenuListItem[] => {
    const u = user;
    const effective = u?.effectiveBalance ?? 0;
    const balanceClass =
      effective < 0
        ? styles.balanceNeg
        : effective > 0
          ? styles.balancePos
          : styles.balanceNeu;

    const guarantorKey = guarantorSidebarKey(u);
    const guarantorLabel =
      guarantorKey === "guarantorIam"
        ? t("sidebar.guarantorIam")
        : guarantorKey === "guarantorMySingular"
          ? t("sidebar.guarantorMySingular")
          : guarantorKey === "guarantorsMine"
            ? t("sidebar.guarantorsMine")
            : t("sidebar.guarantor");

    const iGuarantee = u?.clientsIGuaranteeCount ?? 0;
    const forMe = u?.guarantorsForMeCount ?? 0;
    const pendingRequests = u?.pendingGuarantorRequestsCount ?? 0;
    const incomingRequests = u?.incomingGuarantorRequestsCount ?? 0;
    const appStatus = u?.applicationStatus ?? null;
    const incomingBadge =
      incomingRequests > 0 ? (
        <span
          key="incoming"
          className={clsx(styles.menuStat, styles.menuStatNew)}
        >
          {t("sidebar.guarantorIncomingNew")} {incomingRequests}
        </span>
      ) : null;
    const guarantorTrailing =
      guarantorKey === "guarantorIam" && iGuarantee > 0 ? (
        <span className={styles.menuTrailingGroup}>
          {incomingBadge}
          <span className={styles.menuStat}>{iGuarantee}</span>
        </span>
      ) : forMe > 0 ? (
        <span className={styles.menuTrailingGroup}>
          {incomingBadge}
          <span className={styles.menuStat}>{forMe}</span>
        </span>
      ) : incomingBadge ? (
        incomingBadge
      ) : pendingRequests > 0 ? (
        <span className={clsx(styles.menuStat, styles.menuStatPending)}>
          {t("sidebar.guarantorPending")}
        </span>
      ) : u?.role === "REJECTFIRST" ? (
        <span className={styles.menuStat}>{t("sidebar.addGuarantor")}</span>
      ) : appStatus === "PENDING" ? (
        <span className={clsx(styles.menuStat, styles.menuStatPending)}>
          {t("sidebar.guarantorPending")}
        </span>
      ) : undefined;

    const unread = u?.unreadNotificationsCount ?? 0;
    const notificationsTrailing =
      unread > 0 ? (
        <span className={clsx(styles.menuStat, styles.menuStatNew)}>
          {t("sidebar.notificationsNew")} {unread}
        </span>
      ) : undefined;

    const tripsCount = u?.completedTripsCount ?? 0;
    const ownedCars = u?.ownedCarsCount ?? 0;

    const items: MenuListItem[] = [
      {
        label: t("sidebar.tripsOnly"),
        icon: <MdHistory size={22} />,
        href: "/client/trips",
        trailing:
          tripsCount > 0 ? (
            <span className={styles.menuStat}>{tripsCount}</span>
          ) : undefined,
      },
      {
        label: t("sidebar.wallet"),
        icon: <MdAccountBalanceWallet size={22} />,
        href: "/client/wallet",
        trailing: (
          <span className={clsx(styles.menuStat, balanceClass)}>
            {formatTenge(effective, currentLocale)}
          </span>
        ),
      },
    ];

    if (ownedCars > 0) {
      items.push({
        label: t("sidebar.myCars"),
        icon: <MdDirectionsCar size={22} />,
        href: "/client/my-cars",
        trailing: <span className={styles.menuStat}>{ownedCars}</span>,
      });
    }

    items.push(
      {
        label: t("sidebar.notifications"),
        icon: <MdNotifications size={22} />,
        href: "/client/notifications",
        trailing: notificationsTrailing,
      },
      {
        label: guarantorLabel,
        icon: <MdVerifiedUser size={22} />,
        href:
          guarantorKey === "guarantorIam"
            ? "/client/guarantor/my-clients"
            : "/client/guarantor/my-guarantors",
        trailing: guarantorTrailing,
      },
      {
        label: t("sidebar.rules"),
        icon: <MdGavel size={22} />,
        href: "/client/terms",
      },
    );

    return items;
  }, [user, t, currentLocale]);

  const initials = getInitials(user);
  const subtitle =
    user?.phone || user?.email || t("sidebar.myProfile");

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
