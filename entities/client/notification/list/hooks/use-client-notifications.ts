"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { fetchClientNotifications } from "../api/get-client-notifications";
import type {
  NotificationItem,
  NotificationTab,
  NotificationTabKey,
} from "../model/types";

interface UseClientNotificationsParams {
  tab: NotificationTabKey;
  pageSize?: number;
}

export interface UseClientNotificationsState {
  items: NotificationItem[];
  tabs: NotificationTab[];
  unreadCount: number;
  loading: boolean;
  loadingMore: boolean;
  error: string | null;
  hasMore: boolean;
  loadMore: () => void;
  refetch: () => void;
}

export function useClientNotifications({
  tab,
  pageSize = 30,
}: UseClientNotificationsParams): UseClientNotificationsState {
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [tabs, setTabs] = useState<NotificationTab[]>([]);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [cursor, setCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [loadingMore, setLoadingMore] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState<number>(0);

  const inFlight = useRef<AbortController | null>(null);

  const loadInitial = useCallback(() => {
    inFlight.current?.abort();
    const ac = new AbortController();
    inFlight.current = ac;
    setLoading(true);
    setError(null);
    fetchClientNotifications({ tab, limit: pageSize })
      .then((data) => {
        if (ac.signal.aborted) return;
        setItems(data.items);
        setTabs(data.tabs);
        setUnreadCount(data.unreadCount);
        setCursor(data.nextCursor);
        setHasMore(data.hasMore);
      })
      .catch((err: unknown) => {
        if (ac.signal.aborted) return;
        setError(err instanceof Error ? err.message : "Unknown error");
      })
      .finally(() => {
        if (!ac.signal.aborted) setLoading(false);
      });
  }, [tab, pageSize]);

  useEffect(() => {
    loadInitial();
    return () => inFlight.current?.abort();
  }, [loadInitial, tick]);

  const loadMore = useCallback(() => {
    if (loading || loadingMore || !hasMore || !cursor) return;
    setLoadingMore(true);
    fetchClientNotifications({ tab, limit: pageSize, cursor })
      .then((data) => {
        setItems((prev) => {
          const existing = new Set(prev.map((x) => x.id));
          const fresh = data.items.filter((x) => !existing.has(x.id));
          return [...prev, ...fresh];
        });
        setTabs(data.tabs);
        setUnreadCount(data.unreadCount);
        setCursor(data.nextCursor);
        setHasMore(data.hasMore);
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : "Unknown error");
      })
      .finally(() => {
        setLoadingMore(false);
      });
  }, [cursor, hasMore, loading, loadingMore, pageSize, tab]);

  const refetch = useCallback(() => {
    setTick((v) => v + 1);
  }, []);

  return {
    items,
    tabs,
    unreadCount,
    loading,
    loadingMore,
    error,
    hasMore,
    loadMore,
    refetch,
  };
}
