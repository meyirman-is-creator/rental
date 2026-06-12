"use client";

import { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/shared/lib/hooks";
import {
  connectUserStatusSocket,
  mapUserMePayload,
} from "@/entities/auth/me";
import {
  getAccessToken,
  selectUser,
  setUser,
} from "@/entities/auth/session";
import { getRestApiOrigin } from "@/shared/network";

const isDev = process.env.NODE_ENV !== "production";

function debug(label: string, payload: unknown) {
  if (!isDev) return;
  // eslint-disable-next-line no-console
  console.debug(`[status-banner] ${label}`, payload);
}

/**
 * Свежий fetch `/api/v2/auth/user/me` в обход fetch-кэша Next.js. Используется
 * для инициального resync'а при маунте баннера, чтобы стартовое состояние не
 * зависело от того, насколько устарел user в Redux.
 */
async function fetchUserMeFresh(): Promise<Record<string, unknown> | null> {
  const token = getAccessToken();
  if (!token) return null;
  try {
    const res = await fetch(`${getRestApiOrigin()}/api/v2/auth/user/me`, {
      method: "GET",
      cache: "no-store",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
        "Cache-Control": "no-cache",
        Pragma: "no-cache",
      },
    });
    if (!res.ok) return null;
    return (await res.json()) as Record<string, unknown>;
  } catch {
    return null;
  }
}

/**
 * Синхронизирует `state.auth.user` с актуальным статусом заявки.
 *
 *   1. **Инициальный REST-resync** — один свежий no-store запрос
 *      `/api/v2/auth/user/me` на маунте: стартовое состояние гарантированно
 *      актуальное.
 *   2. **WS `/ws/auth/user/status`** — теперь event-driven: бэк перестал
 *      слать снимки каждые 2 с и отдаёт payload той же v2-схемы, что REST.
 *      Поэтому WS-push диспатчится прямо в `setUser` — двойных round-trip'ов
 *      больше нет.
 *
 *   При `role === "user"` или отсутствии токена WS не открываем — у юзера с
 *   полным доступом баннер всё равно `null`.
 */
export function useUserStatusSync(): void {
  const dispatch = useAppDispatch();
  const role = useAppSelector(selectUser)?.role ?? null;

  // 1) Инициальный REST-resync при маунте.
  useEffect(() => {
    if (!getAccessToken()) return;
    let cancelled = false;
    (async () => {
      const raw = await fetchUserMeFresh();
      if (cancelled || !raw) return;
      const mapped = mapUserMePayload(raw);
      debug("REST resync", {
        role: mapped.role,
        guarantorsForMeCount: mapped.guarantorsForMeCount,
        application: mapped.application,
      });
      dispatch(setUser(mapped));
    })();
    return () => {
      cancelled = true;
    };
  }, [dispatch]);

  // 2) WS-канал — event-driven обновления.
  useEffect(() => {
    if (!role || role === "user") return;
    if (!getAccessToken()) return;

    const handle = connectUserStatusSocket({
      onMessage: (raw) => {
        try {
          const mapped = mapUserMePayload(raw);
          debug("WS push", {
            role: mapped.role,
            guarantorsForMeCount: mapped.guarantorsForMeCount,
            application: mapped.application,
          });
          dispatch(setUser(mapped));
        } catch {
          // некорректный payload — игнорируем
        }
      },
      onStatus: (s) => debug("WS status", s),
    });
    return () => handle.close();
  }, [role, dispatch]);
}
