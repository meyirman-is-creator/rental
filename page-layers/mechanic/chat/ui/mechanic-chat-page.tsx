"use client";

import { useEffect, useLayoutEffect } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { ArrowLeft } from "lucide-react";
import { useMechanicAppHeader } from "@/shared/lib/mechanic-app-header";
import { useAppDispatch, useAppSelector } from "@/shared/lib/hooks";
import {
  fetchAppChatHistory,
  selectChatMessages,
  selectChatStatus,
  setChatId,
  setMessages,
} from "@/entities/chat";
import { useChatSocket } from "@/features/chat";
import {
  ChatComposer,
  ChatStatusIndicator,
  ChatThread,
} from "@/widgets/chat";
import styles from "./mechanic-chat-page.module.scss";

export function MechanicChatPage() {
  const t = useTranslations("mechanicChat");
  const tCommon = useTranslations("common");
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { setHeader } = useMechanicAppHeader();

  const messages = useAppSelector(selectChatMessages);
  const status = useAppSelector(selectChatStatus);

  const { sendMessage, retryMessage } = useChatSocket();

  // Подгружаем историю один раз при открытии экрана — пользователь
  // видит переписку сразу, не дожидаясь, пока WS пришлёт новые сообщения.
  // Дубликаты с приходящими через WS сообщениями отсекаются по id в slice.
  useEffect(() => {
    const ac = new AbortController();
    (async () => {
      try {
        const history = await fetchAppChatHistory({
          limit: 50,
          signal: ac.signal,
        });
        if (ac.signal.aborted) return;
        if (history.chatId) dispatch(setChatId(history.chatId));
        if (history.messages.length > 0) {
          dispatch(setMessages(history.messages));
        }
      } catch {
        // тихо — экран всё равно живёт, WS принесёт live-сообщения.
      }
    })();
    return () => ac.abort();
  }, [dispatch]);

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
        <ChatThread messages={messages} onRetry={retryMessage} />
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
