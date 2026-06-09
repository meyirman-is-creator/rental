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
import { useMechanicAppHeader } from "@/shared/lib/mechanic-app-header";
import { useAppDispatch, useAppSelector } from "@/shared/lib/hooks";
import {
  fetchAppChatMessages,
  markAppChatRead,
  selectChatMessages,
  selectChatStatus,
  setChatId,
  setChatReadMarker,
  setMessages,
} from "@/entities/chat";
import { setUnreadChat } from "@/entities/auth/session";
import { useChatSocket } from "@/features/chat";
import {
  ChatComposer,
  ChatStatusIndicator,
  ChatThread,
  ChatThreadSkeleton,
} from "@/widgets/chat";
import styles from "./mechanic-chat-page.module.scss";

// Помечаем прочитанным с небольшой задержкой — пачка ответов от AI/менеджера
// сворачивается в один POST, а «новое» успевает мелькнуть на экране.
const MARK_READ_DEBOUNCE_MS = 2400;

export function MechanicChatPage() {
  const t = useTranslations("mechanicChat");
  const tCommon = useTranslations("common");
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { setHeader } = useMechanicAppHeader();

  const messages = useAppSelector(selectChatMessages);
  const status = useAppSelector(selectChatStatus);

  const { sendMessage, retryMessage } = useChatSocket();

  // Идентификаторы сообщений, которые пришли уже после открытия экрана —
  // только они получают пометку «Новое». Сообщения из истории НЕ помечаются:
  // при перезаходе/refresh пометки не должно быть. Очищаем при подтверждении
  // прочтения на сервере.
  const initialIdsRef = useRef<Set<string> | null>(null);
  const newIncomingIdsRef = useRef<Set<string>>(new Set());
  const [newIncomingIds, setNewIncomingIds] = useState<ReadonlySet<string>>(
    new Set(),
  );
  // Skeleton показываем строго до первого ответа от истории. Если WS успеет
  // принести live-сообщение раньше — скелет тоже снимется.
  const [historyLoading, setHistoryLoading] = useState(true);

  const markReadNow = useCallback(async () => {
    try {
      const marker = await markAppChatRead({});
      if (!marker) return;
      dispatch(
        setChatReadMarker({
          lastReadMessageId: marker.lastReadMessageId,
          unreadCount: marker.unreadCount,
        }),
      );
      dispatch(setUnreadChat(marker.unreadCount));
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

  // История подгружается один раз при открытии экрана.
  useEffect(() => {
    const ac = new AbortController();
    (async () => {
      try {
        const history = await fetchAppChatMessages({
          limit: 50,
          signal: ac.signal,
        });
        if (ac.signal.aborted) return;
        if (history.chatId) dispatch(setChatId(history.chatId));
        if (history.messages.length > 0) {
          dispatch(setMessages(history.messages));
        }
        dispatch(
          setChatReadMarker({
            lastReadMessageId: history.lastReadMessageId,
            unreadCount: history.unreadCount,
          }),
        );
        initialIdsRef.current = new Set(
          history.messages.map((m) => m.id).filter((id): id is string => !!id),
        );
        if (history.unreadCount > 0) {
          void markReadNow();
        }
      } catch {
        if (initialIdsRef.current === null) {
          initialIdsRef.current = new Set();
        }
      } finally {
        if (!ac.signal.aborted) {
          setHistoryLoading(false);
        }
      }
    })();
    return () => {
      ac.abort();
      if (markReadTimerRef.current) {
        clearTimeout(markReadTimerRef.current);
        markReadTimerRef.current = null;
      }
    };
  }, [dispatch, markReadNow]);

  // Auto mark-read при live-входящих от AI/менеджера.
  const lastSeenIdRef = useRef<string | null>(null);
  useEffect(() => {
    const last = messages[messages.length - 1];
    if (!last || last.sender === "user" || last.id == null) return;
    if (lastSeenIdRef.current === last.id) return;
    lastSeenIdRef.current = last.id;
    scheduleMarkRead();
  }, [messages, scheduleMarkRead]);

  // Маркер «Новое» — только для id'шников, которых не было в стартовом наборе.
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
      right: <ChatStatusIndicator status={status} />,
    });
    return () => setHeader({ title: null, left: null, right: null });
  }, [t, tCommon, status, setHeader, router]);

  const composerDisabled =
    status === "auth_error" || status === "closed";

  return (
    <div className={styles.wrapper}>
      <div className={styles.scroll}>
        {historyLoading && messages.length === 0 ? (
          <ChatThreadSkeleton />
        ) : (
          <ChatThread
            messages={messages}
            onRetry={retryMessage}
            newIds={newIncomingIds}
            newDividerLabel={t("newDivider")}
          />
        )}
      </div>
      <div className={styles.composerSlot}>
        <ChatComposer
          onSend={(text) => sendMessage(text)}
          disabled={composerDisabled}
        />
      </div>
    </div>
  );
}
