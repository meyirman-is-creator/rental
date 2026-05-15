"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { fetchMechanicNotifications } from "../api/get-mechanic-notifications";
import type {
  MechanicNotificationItem,
  MechanicNotificationTab,
  MechanicNotificationTabKey,
} from "../model/types";

interface UseMechanicNotificationsParams {
  tab: MechanicNotificationTabKey;
  pageSize?: number;
}

export interface UseMechanicNotificationsState {
  items: MechanicNotificationItem[];
  tabs: MechanicNotificationTab[];
  unreadCount: number;
  loading: boolean;
  loadingMore: boolean;
  error: string | null;
  hasMore: boolean;
  loadMore: () => void;
  refetch: () => void;
}

export function useMechanicNotifications({
  tab,
  pageSize = 30,
}: UseMechanicNotificationsParams): UseMechanicNotificationsState {
  const [items, setItems] = useState<MechanicNotificationItem[]>([]);
  const [tabs, setTabs] = useState<MechanicNotificationTab[]>([]);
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
    fetchMechanicNotifications({ tab, limit: pageSize })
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
    fetchMechanicNotifications({ tab, limit: pageSize, cursor })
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
