"use client";

import React, { useEffect, useLayoutEffect, useMemo } from "react";
import {
  Car,
  ShieldCheck,
  ScrollText,
  Bell,
  Gift,
} from "lucide-react";
import clsx from "clsx";
import { useTranslations } from "next-intl";
import { useAppDispatch, useAppSelector } from "@/shared/lib/hooks";
import {
  applyIncomingChatMessage,
  selectUser,
  setUnreadChat,
} from "@/entities/auth/session";
import type { User } from "@/entities/auth/me";
import {
  fetchClientChatMessages,
  type ChatClientMessagesResult,
} from "@/entities/chat-client";
import { useChatClientNotifications } from "@/features/chat-client";
import { useClientAppHeader } from "@/shared/lib/client-app-header";
import { ThemeToggle } from "@/widgets/shared/theme-toggle";
import { HeaderLangSwitcher } from "@/widgets/shared/header-lang-switcher";
import {
  MenuProfileCard,
  MenuList,
  MenuHeroStats,
  MenuChatCard,
  type MenuListItem,
} from "@/widgets/client/menu";
import styles from "./client-menu-page.module.scss";

// Module-level in-flight promise дедупает GET /app/chat/messages?limit=1
// на маунте. React 19 в dev-режиме монтирует компоненты дважды подряд
// (Strict Mode), и хотя AbortController отменяет второй await, HTTP-запрос
// браузер уже успел отправить в оба раза. Общая переменная позволяет обоим
// проходам эффекта разделить один и тот же fetch — сеть видит один запрос.
let chatSnapshotInFlight: Promise<ChatClientMessagesResult> | null = null;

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

/** Превью последнего сообщения чата для строки меню. */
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

export function ClientMenuPage() {
  const t = useTranslations("common");
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectUser);
  const { setHeader } = useClientAppHeader();

  // Пока меню открыто, держим живое соединение с чатом: новые сообщения от
  // AI/менеджера тут же обновляют превью и бейдж непрочитанных без перезапроса
  // `/user/me`. На состояние ленты чата хук не влияет.
  useChatClientNotifications();

  // Подтягиваем последнее сообщение чата напрямую с бэка — `/user/me` может
  // приехать со stale `last_chat_message: null`, и тогда карточка показывала бы
  // заглушку «Напишите нам — ответим прямо здесь», даже если переписка есть.
  // Чтобы placeholder появлялся только для реально пустых чатов, при заходе
  // на меню делаем мини-запрос `GET /api/app/chat/messages?limit=1` и кладём
  // ответ через тот же экшен, что и WS, — так превью получает свежий текст.
  useEffect(() => {
    // Signal нужен только чтобы не диспатчить в размонтированный стор —
    // сам fetch расшариваем через module-level промис (см. комментарий у
    // chatSnapshotInFlight), иначе StrictMode шлёт два HTTP подряд.
    let cancelled = false;
    const promise =
      chatSnapshotInFlight ??
      (chatSnapshotInFlight = fetchClientChatMessages({ limit: 1 }).finally(
        () => {
          if (chatSnapshotInFlight === promise) chatSnapshotInFlight = null;
        },
      ));

    promise
      .then((snapshot) => {
        if (cancelled) return;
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
        // Серверный счётчик непрочитанных вытесняет «оптимистичный» инкремент
        // от WS и согласован с реальным состоянием чата.
        dispatch(setUnreadChat(snapshot.unreadCount));
      })
      .catch(() => {
        // тихо — превью обновится в следующий заход или по WS-событию.
      });
    return () => {
      cancelled = true;
    };
  }, [dispatch]);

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
        label: t("sidebar.notifications"),
        icon: <Bell size={20} strokeWidth={1.8} />,
        href: "/client/notifications",
        trailing: notificationsTrailing,
      },
      {
        label: t("sidebar.referral"),
        icon: <Gift size={20} strokeWidth={1.8} />,
        href: "/client/referral",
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

  const chatSubtitle = useMemo(
    () =>
      chatPreview(user, {
        image: t("sidebar.chatPreview.image"),
        voice: t("sidebar.chatPreview.voice"),
        you: t("sidebar.chatPreview.you"),
      }),
    [user, t],
  );
  const unreadChat = user?.lastChatMessage?.unreadCount ?? 0;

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

          <div className={`${styles.rise} ${styles.d4}`}>
            <MenuChatCard
              label={t("sidebar.chat")}
              subtitle={chatSubtitle}
              unreadCount={unreadChat}
              emptyHint={t("sidebar.chatPreview.empty")}
              unreadLabel={t("sidebar.chatUnread")}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
