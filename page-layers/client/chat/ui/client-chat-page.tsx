"use client";

import { useEffect, useLayoutEffect } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { ArrowLeft } from "lucide-react";
import { useClientAppHeader } from "@/shared/lib/client-app-header";
import { useAppDispatch, useAppSelector } from "@/shared/lib/hooks";
import {
  fetchClientChatHistory,
  selectChatClientMessages,
  selectChatClientStatus,
  setChatClientId,
  setClientMessages,
} from "@/entities/chat-client";
import { useChatClientSocket } from "@/features/chat-client";
import {
  ClientChatComposer,
  ClientChatStatusIndicator,
  ClientChatThread,
} from "@/widgets/client/chat";
import styles from "./client-chat-page.module.scss";

export function ClientChatPage() {
  const t = useTranslations("clientChat");
  const tCommon = useTranslations("common");
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { setHeader } = useClientAppHeader();

  const messages = useAppSelector(selectChatClientMessages);
  const status = useAppSelector(selectChatClientStatus);

  const { sendMessage, retryMessage } = useChatClientSocket();

  // История подгружается один раз при открытии экрана — пользователь
  // видит переписку, не дожидаясь WS-сообщений. Дубли отсекаются по id.
  useEffect(() => {
    const ac = new AbortController();
    (async () => {
      try {
        const history = await fetchClientChatHistory({
          limit: 50,
          signal: ac.signal,
        });
        if (ac.signal.aborted) return;
        if (history.chatId) dispatch(setChatClientId(history.chatId));
        if (history.messages.length > 0) {
          dispatch(setClientMessages(history.messages));
        }
      } catch {
        // тихо — WS принесёт live-сообщения.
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
      right: <ClientChatStatusIndicator status={status} />,
    });
    return () => setHeader({ title: null, left: null, right: null });
  }, [t, tCommon, status, setHeader, router]);

  const composerDisabled = status === "auth_error" || status === "closed";

  return (
    <div className={styles.wrapper}>
      <div className={styles.scroll}>
        <ClientChatThread messages={messages} onRetry={retryMessage} />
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
