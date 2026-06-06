"use client";

import React, { useLayoutEffect, useMemo } from "react";
import {
  Car,
  ShieldCheck,
  ScrollText,
  LogOut,
  Bell,
  MessageCircle,
} from "lucide-react";
import clsx from "clsx";
import { useTranslations } from "next-intl";
import { useLogout } from "@/features/auth/logout";
import { useAppSelector } from "@/shared/lib/hooks";
import { selectUser } from "@/entities/auth/session";
import type { User } from "@/entities/auth/me";
import { useClientAppHeader } from "@/shared/lib/client-app-header";
import { ThemeToggle } from "@/widgets/shared/theme-toggle";
import { HeaderLangSwitcher } from "@/widgets/shared/header-lang-switcher";
import {
  MenuProfileCard,
  MenuList,
  MenuHeroStats,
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
  const logout = useLogout();
  const user = useAppSelector(selectUser);
  const { setHeader } = useClientAppHeader();

  useLayoutEffect(() => {
    setHeader({
      title: t("nav.menu"),
      left: null,
      right: (
        <>
          <HeaderLangSwitcher ariaLabel={t("sidebar.language")} />
          <ThemeToggle ariaLabel={t("actions.themeToggle")} />
        </>
      ),
    });
    return () => setHeader({ title: null, left: null, right: null });
  }, [t, setHeader]);

  const menuItems = useMemo((): MenuListItem[] => {
    const u = user;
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

    const ownedCars = u?.ownedCarsCount ?? 0;

    const items: MenuListItem[] = [];

    if (ownedCars > 0) {
      items.push({
        label: t("sidebar.myCars"),
        icon: <Car size={20} strokeWidth={1.8} />,
        href: "/client/my-cars",
        trailing: <span className={styles.menuStat}>{ownedCars}</span>,
      });
    }

    items.push(
      {
        label: t("sidebar.chat"),
        icon: <MessageCircle size={20} strokeWidth={1.8} />,
        href: "/client/chat",
      },
      {
        label: t("sidebar.notifications"),
        icon: <Bell size={20} strokeWidth={1.8} />,
        href: "/client/notifications",
        trailing: notificationsTrailing,
      },
      {
        label: guarantorLabel,
        icon: <ShieldCheck size={20} strokeWidth={1.8} />,
        href:
          guarantorKey === "guarantorIam"
            ? "/client/guarantor/my-clients"
            : "/client/guarantor/my-guarantors",
        trailing: guarantorTrailing,
      },
      {
        label: t("sidebar.rules"),
        icon: <ScrollText size={20} strokeWidth={1.8} />,
        href: "/client/terms",
      },
    );

    return items;
  }, [user, t]);

  const initials = getInitials(user);
  const subtitle = user?.phone || user?.email || t("sidebar.myProfile");

  return (
    <div className={styles.wrapper}>
      <div className={styles.scroll}>
        <div className={styles.inner}>
          <div className={`${styles.rise} ${styles.d1}`}>
            <MenuProfileCard
              href="/client/profile"
              profileLabel={t("sidebar.myProfile")}
              displayName={displayUserName(user)}
              subtitle={subtitle}
              initials={initials}
              selfieUrl={user?.selfieUrl}
            />
          </div>

          <div className={`${styles.rise} ${styles.d2}`}>
            <MenuHeroStats user={user} />
          </div>

          <div className={`${styles.rise} ${styles.d3}`}>
            <MenuList items={menuItems} />
          </div>

          <button
            type="button"
            className={`${styles.logoutBtn} ${styles.rise} ${styles.d4}`}
            onClick={() => logout()}
          >
            <LogOut size={18} strokeWidth={1.8} />
            <span>{t("sidebar.logout")}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
