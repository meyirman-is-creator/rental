"use client";

import { useEffect } from "react";
import { useAppDispatch } from "@/shared/lib/hooks";
import { applyIncomingChatMessage } from "@/entities/auth/session";
import { connectChatSocket } from "../../connect/lib/chat-socket";

/**
 * Лёгкий слушатель `/ws/app/chat` для экранов, где сам тред чата не нужен —
 * например, `/mechanic/menu`: при входящем сообщении от AI/менеджера сразу
 * растёт `user.lastChatMessage.unreadCount` и обновляется preview-строка,
 * без перезапроса `/user/me`.
 *
 * Не трогает редьюсер `chat`, поэтому может работать параллельно со
 * страницей чата (когда юзер быстро перепрыгивает между экранами).
 */
export function useChatNotifications(): void {
  const dispatch = useAppDispatch();

  useEffect(() => {
    const handle = connectChatSocket({
      onStatus: () => {},
      onReady: () => {},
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
      onError: () => {},
    });
    return () => handle.close();
  }, [dispatch]);
}
