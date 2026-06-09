"use client";

import React, { useEffect, useLayoutEffect, useMemo } from "react";
import { Bell, BookOpen } from "lucide-react";
import { useTranslations } from "next-intl";
import clsx from "clsx";
import { useAppDispatch, useAppSelector } from "@/shared/lib/hooks";
import {
  applyIncomingChatMessage,
  selectUser,
  setUnreadChat,
} from "@/entities/auth/session";
import type { User } from "@/entities/auth/me";
import { fetchAppChatMessages } from "@/entities/chat";
import { useChatNotifications } from "@/features/chat";
import { useMechanicAppHeader } from "@/shared/lib/mechanic-app-header";
import { ThemeToggle } from "@/widgets/shared/theme-toggle";
import { HeaderLangSwitcher } from "@/widgets/shared/header-lang-switcher";
import {
  MechanicMenuHeroStats,
  MechanicMenuList,
  MechanicProfileCard,
  MechanicMenuChatCard,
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
  const trimmed = core.length > 60 ? `${core.slice(0, 60).trimEnd()}…` : core;
  return m.fromMe ? `${fallbacks.you}: ${trimmed}` : trimmed;
}

export function MechanicMenuPage() {
  const t = useTranslations("common.mechanic.menu");
  const tNav = useTranslations("common.mechanic.nav");
  const tCommon = useTranslations("common");
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectUser);
  const { setHeader } = useMechanicAppHeader();

  // Live-обновления превью и бейджа чата без перезапроса /user/me.
  useChatNotifications();

  // Подтягиваем последнее сообщение чата напрямую с бэка — `/user/me` может
  // приехать со stale `last_chat_message: null`, и тогда карточка показывала бы
  // заглушку. Чтобы placeholder появлялся только для реально пустых чатов,
  // при заходе на меню делаем мини-запрос `GET /api/app/chat/messages?limit=1`.
  useEffect(() => {
    const ac = new AbortController();
    (async () => {
      try {
        const snapshot = await fetchAppChatMessages({
          limit: 1,
          signal: ac.signal,
        });
        if (ac.signal.aborted) return;
        const latest = snapshot.messages[snapshot.messages.length - 1];
        if (latest) {
          dispatch(
            applyIncomingChatMessage({
              chatId: snapshot.chatId,
              id: latest.id,
              body: latest.body,
              sender: latest.sender,
              senderName: latest.senderName,
              hasImage: latest.imageUrl != null,
              hasVoice: latest.voiceDurationSeconds != null,
              sentAt: latest.sentAt,
            }),
          );
        }
        dispatch(setUnreadChat(snapshot.unreadCount));
      } catch {
        // тихо — превью обновится в следующий заход или по WS-событию.
      }
    })();
    return () => ac.abort();
  }, [dispatch]);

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
    return [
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

  const chatSubtitle = useMemo(
    () =>
      chatPreview(user, {
        image: t("chatPreview.image"),
        voice: t("chatPreview.voice"),
        you: t("chatPreview.you"),
      }),
    [user, t],
  );
  const unreadChat = user?.lastChatMessage?.unreadCount ?? 0;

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

          <div className={`${styles.rise} ${styles.d4}`}>
            <MechanicMenuChatCard
              label={t("chat")}
              subtitle={chatSubtitle}
              unreadCount={unreadChat}
              emptyHint={t("chatPreview.empty")}
              unreadLabel={t("chatUnread")}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
