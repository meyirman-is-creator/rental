"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { ArrowLeft } from "lucide-react";
import { useClientAppHeader } from "@/shared/lib/client-app-header";
import { useAppDispatch, useAppSelector } from "@/shared/lib/hooks";
import {
  fetchClientChatMessages,
  markChatClientRead,
  selectChatClientMessages,
  selectChatClientStatus,
  setChatClientId,
  setChatClientReadMarker,
  setClientMessages,
  type ChatClientMessagesResult,
} from "@/entities/chat-client";
import { setUnreadChat } from "@/entities/auth/session";
import { useChatClientSocket } from "@/features/chat-client";
import {
  ClientChatComposer,
  ClientChatStatusIndicator,
  ClientChatThread,
  ClientChatThreadSkeleton,
} from "@/widgets/client/chat";
import styles from "./client-chat-page.module.scss";

// Помечаем прочитанным с небольшой задержкой — пачка ответов от AI/менеджера
// сворачивается в один POST, а «новое» успевает мелькнуть на экране.
const MARK_READ_DEBOUNCE_MS = 2400;

// Module-level in-flight promise для истории чата (limit=50). React 19 в
// dev-режиме монтирует компонент дважды подряд (StrictMode); хотя
// AbortController отменяет ответ первого прохода, HTTP-запрос браузер уже
// успел отправить оба раза. Общая переменная позволяет обоим проходам
// разделить один и тот же fetch — сеть видит один запрос, POST /messages/read
// тоже уходит один раз (из .then только «активной» подписки, cancelled=false).
let chatHistoryInFlight: Promise<ChatClientMessagesResult> | null = null;

export function ClientChatPage() {
  const t = useTranslations("clientChat");
  const tCommon = useTranslations("common");
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { setHeader } = useClientAppHeader();

  const messages = useAppSelector(selectChatClientMessages);
  const status = useAppSelector(selectChatClientStatus);

  const { sendMessage, retryMessage } = useChatClientSocket();

  // Идентификаторы сообщений, которые пришли уже после открытия экрана —
  // только они получают пометку «Новое». Сообщения из истории (включая
  // непрочитанные с прошлой сессии) НЕ помечаются: при перезаходе/обновлении
  // экрана пометки не должно быть. Сет очищается при подтверждении прочтения
  // на сервере — это даёт пользователю заметную, но не висящую вечно отметку.
  const initialIdsRef = useRef<Set<string> | null>(null);
  const newIncomingIdsRef = useRef<Set<string>>(new Set());
  const [newIncomingIds, setNewIncomingIds] = useState<ReadonlySet<string>>(
    new Set(),
  );
  // Skeleton показываем строго до первого ответа от истории (fetchClientChatMessages).
  // Если WS успеет принести live-сообщение раньше — скелет тоже снимается, чтобы
  // пользователь не видел подложку поверх реальной реплики.
  const [historyLoading, setHistoryLoading] = useState(true);

  // Один общий helper: бьём в /messages/read и сразу гасим бейдж в меню.
  // Дёргается дебаунсом, чтобы пачка входящих от AI/менеджера не превратилась
  // в шквал POST'ов.
  const markReadNow = useCallback(async () => {
    try {
      const marker = await markChatClientRead({});
      if (!marker) return;
      dispatch(
        setChatClientReadMarker({
          lastReadMessageId: marker.lastReadMessageId,
          unreadCount: marker.unreadCount,
        }),
      );
      dispatch(setUnreadChat(marker.unreadCount));
      // Сервер зафиксировал прочтение — пометки «Новое» снимаем.
      if (newIncomingIdsRef.current.size > 0) {
        newIncomingIdsRef.current = new Set();
        setNewIncomingIds(new Set());
      }
    } catch {
      // best-effort — следующее открытие экрана повторит попытку.
    }
  }, [dispatch]);

  const markReadTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const scheduleMarkRead = useCallback(() => {
    if (markReadTimerRef.current) clearTimeout(markReadTimerRef.current);
    markReadTimerRef.current = setTimeout(() => {
      markReadTimerRef.current = null;
      void markReadNow();
    }, MARK_READ_DEBOUNCE_MS);
  }, [markReadNow]);

  // История подгружается один раз при открытии экрана — пользователь
  // видит переписку, не дожидаясь WS-сообщений. Дубли отсекаются по id.
  useEffect(() => {
    // Signal внутри fetch убран — сам запрос расшариваем через
    // chatHistoryInFlight, а от применения к размонтированному стору
    // защищаемся флагом cancelled. Так под StrictMode всё равно уходит
    // один HTTP и один POST /messages/read.
    let cancelled = false;
    const promise =
      chatHistoryInFlight ??
      (chatHistoryInFlight = fetchClientChatMessages({ limit: 50 }).finally(
        () => {
          if (chatHistoryInFlight === promise) chatHistoryInFlight = null;
        },
      ));

    promise
      .then((history) => {
        if (cancelled) return;
        if (history.chatId) dispatch(setChatClientId(history.chatId));
        if (history.messages.length > 0) {
          dispatch(setClientMessages(history.messages));
        }
        dispatch(
          setChatClientReadMarker({
            lastReadMessageId: history.lastReadMessageId,
            unreadCount: history.unreadCount,
          }),
        );
        // Зафиксировали стартовый набор id'шников — всё, что было на момент
        // открытия экрана, считаем «уже виденным», даже если оно не прочитано.
        initialIdsRef.current = new Set(
          history.messages.map((m) => m.id).filter((id): id is string => !!id),
        );
        if (history.unreadCount > 0) {
          // Открыли чат с непрочитанным — сразу гасим, не дожидаясь скролла.
          void markReadNow();
        }
      })
      .catch(() => {
        if (cancelled) return;
        // тихо — WS принесёт live-сообщения.
        if (initialIdsRef.current === null) {
          initialIdsRef.current = new Set();
        }
      })
      .finally(() => {
        if (cancelled) return;
        setHistoryLoading(false);
      });
    return () => {
      cancelled = true;
      if (markReadTimerRef.current) {
        clearTimeout(markReadTimerRef.current);
        markReadTimerRef.current = null;
      }
    };
  }, [dispatch, markReadNow]);

  // Пока экран открыт, новое сообщение от AI/менеджера сразу считаем
  // прочитанным — debounce объединяет серию ответов в один POST.
  const lastSeenIdRef = useRef<string | null>(null);
  useEffect(() => {
    const last = messages[messages.length - 1];
    if (!last || last.sender === "user" || last.id == null) return;
    if (lastSeenIdRef.current === last.id) return;
    lastSeenIdRef.current = last.id;
    scheduleMarkRead();
  }, [messages, scheduleMarkRead]);

  // Отдельно — маркер «Новое»: подсвечивает только id'шники, которых не было
  // в стартовом наборе истории. Параллельно отделяет live-доставку от истории.
  useEffect(() => {
    if (initialIdsRef.current === null) return;
    const initial = initialIdsRef.current;
    const known = newIncomingIdsRef.current;
    const toAdd: string[] = [];
    for (const m of messages) {
      if (!m.id || m.sender === "user") continue;
      if (initial.has(m.id) || known.has(m.id)) continue;
      toAdd.push(m.id);
    }
    if (toAdd.length === 0) return;
    const next = new Set(known);
    for (const id of toAdd) next.add(id);
    newIncomingIdsRef.current = next;
    setNewIncomingIds(next);
  }, [messages]);

  useLayoutEffect(() => {
    setHeader({
      title: t("title"),
      left: (
        <button
          type="button"
          className={styles.headerBackBtn}
          onClick={() => router.back()}
          aria-label={tCommon("actions.back")}
        >
          <ArrowLeft size={20} strokeWidth={1.8} aria-hidden />
        </button>
      ),
      right: <ClientChatStatusIndicator status={status} />,
    });
    return () => setHeader({ title: null, left: null, right: null });
  }, [t, tCommon, status, setHeader, router]);

  const composerDisabled = status === "auth_error" || status === "closed";

  return (
    <div className={styles.wrapper}>
      <div className={styles.scroll}>
        {historyLoading && messages.length === 0 ? (
          <ClientChatThreadSkeleton />
        ) : (
          <ClientChatThread
            messages={messages}
            onRetry={retryMessage}
            newIds={newIncomingIds}
            newDividerLabel={t("newDivider")}
          />
        )}
      </div>
      <div className={styles.composerSlot}>
        <ClientChatComposer
          onSend={(text) => sendMessage(text)}
          disabled={composerDisabled}
        />
      </div>
    </div>
  );
}
