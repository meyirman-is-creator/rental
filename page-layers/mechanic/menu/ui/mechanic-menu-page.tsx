"use client";

import React, { useLayoutEffect, useMemo } from "react";
import { Bell, BookOpen, LogOut, MessageCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import clsx from "clsx";
import { useLogout } from "@/features/auth/logout";
import { useAppSelector } from "@/shared/lib/hooks";
import { selectUser } from "@/entities/auth/session";
import type { User } from "@/entities/auth/me";
import { useMechanicAppHeader } from "@/shared/lib/mechanic-app-header";
import { ThemeToggle } from "@/widgets/shared/theme-toggle";
import { HeaderLangSwitcher } from "@/widgets/shared/header-lang-switcher";
import {
  MechanicMenuHeroStats,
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

/** Превью последнего сообщения в чате для строки меню. */
function chatPreview(
  user: User | null,
  fallbacks: { image: string; voice: string; you: string },
): string | null {
  const m = user?.lastChatMessage;
  if (!m) return null;
  const body = m.body?.trim() || "";
  let core = body;
  if (!core) {
    if (m.hasImage) core = fallbacks.image;
    else if (m.hasVoice) core = fallbacks.voice;
    else return null;
  }
  // Сжимаем длинные сообщения — в строке меню максимум ~60 символов.
  const trimmed = core.length > 60 ? `${core.slice(0, 60).trimEnd()}…` : core;
  return m.fromMe ? `${fallbacks.you}: ${trimmed}` : trimmed;
}

export function MechanicMenuPage() {
  const t = useTranslations("common.mechanic.menu");
  const tNav = useTranslations("common.mechanic.nav");
  const tCommon = useTranslations("common");
  const logout = useLogout();
  const user = useAppSelector(selectUser);
  const { setHeader } = useMechanicAppHeader();

  useLayoutEffect(() => {
    setHeader({
      title: tNav("menu"),
      left: null,
      right: (
        <>
          <HeaderLangSwitcher ariaLabel={t("language")} />
          <ThemeToggle ariaLabel={tCommon("actions.themeToggle")} />
        </>
      ),
    });
    return () => setHeader({ title: null, left: null, right: null });
  }, [t, tNav, tCommon, setHeader]);

  const menuItems = useMemo<MechanicMenuListItem[]>(() => {
    const unread = user?.unreadNotificationsCount ?? 0;

    const preview = chatPreview(user, {
      image: t("chatPreview.image"),
      voice: t("chatPreview.voice"),
      you: t("chatPreview.you"),
    });

    return [
      {
        label: t("chat"),
        href: "/mechanic/chat",
        icon: <MessageCircle size={20} strokeWidth={1.8} />,
        subtitle: preview ?? undefined,
      },
      {
        label: t("notifications"),
        href: "/mechanic/notifications",
        icon: <Bell size={20} strokeWidth={1.8} />,
        trailing:
          unread > 0 ? (
            <span className={clsx(styles.menuStat, styles.menuStatNew)}>
              {t("notificationsNew")} {unread}
            </span>
          ) : undefined,
      },
      {
        label: t("rules"),
        href: "/mechanic/terms",
        icon: <BookOpen size={20} strokeWidth={1.8} />,
      },
    ];
  }, [user, t]);

  const subtitle = user?.phone || user?.email || "";

  return (
    <div className={styles.wrapper}>
      <div className={styles.scroll}>
        <div className={styles.inner}>
          <div className={`${styles.rise} ${styles.d1}`}>
            <MechanicProfileCard
              href="/mechanic/profile"
              profileLabel={t("myProfile")}
              displayName={displayUserName(user)}
              subtitle={subtitle}
              initials={getInitials(user)}
              selfieUrl={user?.selfieUrl}
            />
          </div>

          <div className={`${styles.rise} ${styles.d2}`}>
            <MechanicMenuHeroStats user={user} />
          </div>

          <div className={`${styles.rise} ${styles.d3}`}>
            <MechanicMenuList items={menuItems} />
          </div>

          <button
            type="button"
            className={`${styles.logoutBtn} ${styles.rise} ${styles.d4}`}
            onClick={() => logout()}
          >
            <LogOut size={18} strokeWidth={1.8} />
            <span>{t("logout")}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
