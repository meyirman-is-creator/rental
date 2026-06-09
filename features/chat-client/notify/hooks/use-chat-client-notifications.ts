"use client";

import { useEffect } from "react";
import { useAppDispatch } from "@/shared/lib/hooks";
import { applyIncomingChatMessage } from "@/entities/auth/session";
import { connectChatClientSocket } from "../../connect/lib/chat-client-socket";

/**
 * Лёгкий слушатель `/ws/app/chat` для экранов, где сам тред чата не нужен —
 * например, `/client/menu`: при входящем сообщении от AI/менеджера сразу
 * растёт `user.lastChatMessage.unreadCount` и обновляется preview-строка,
 * без перезапроса `/user/me`.
 *
 * Не трогает редьюсер `chatClient`, поэтому может работать параллельно со
 * страницей чата (когда юзер быстро перепрыгивает между экранами).
 */
export function useChatClientNotifications(): void {
  const dispatch = useAppDispatch();

  useEffect(() => {
    const handle = connectChatClientSocket({
      onStatus: () => {
        // На бейдж не влияет — статус смотреть незачем.
      },
      onReady: () => {
        // chat_id уже лежит в `user.lastChatMessage.chatId` после /user/me.
      },
      onServerMessage: (m) => {
        dispatch(
          applyIncomingChatMessage({
            chatId: null,
            id: m.id,
            body: m.body,
            sender: m.sender,
            senderName: m.senderName,
            hasImage: m.imageUrl != null,
            hasVoice: m.voiceDurationSeconds != null,
            sentAt: m.sentAt,
          }),
        );
      },
      onError: () => {
        // Ошибки отправки чужого экрана не касаются.
      },
    });
    return () => handle.close();
  }, [dispatch]);
}
