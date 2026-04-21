import { authGetJson } from "@/entities/auth/session";
import { getRestApiOrigin } from "@/shared/network";
import type {
  NotificationCategory,
  NotificationItem,
  NotificationTab,
  NotificationTabKey,
  NotificationsListResponse,
} from "../model/types";

/* eslint-disable @typescript-eslint/no-explicit-any */

interface RawNotificationItem {
  id: string;
  status: string | null;
  category: string;
  is_important: boolean;
  title: string;
  body: string;
  sent_at: string;
  date_key: string;
  is_read: boolean;
  meta?: Record<string, unknown> | null;
}

interface RawNotificationTab {
  key: string;
  count: number;
}

interface RawListResponse {
  unread_count: number;
  tabs: RawNotificationTab[];
  items: RawNotificationItem[];
  has_more: boolean;
  next_cursor: string | null;
}

const VALID_CATEGORIES: readonly NotificationCategory[] = [
  "finance",
  "trip",
  "promo",
  "booking",
  "fuel",
  "rental",
  "guarantor",
  "application",
  "verification",
  "system",
];

const VALID_TABS: readonly NotificationTabKey[] = [
  "all",
  "unread",
  "important",
  ...VALID_CATEGORIES,
];

function mapCategory(raw: string): NotificationCategory {
  return (VALID_CATEGORIES as readonly string[]).includes(raw)
    ? (raw as NotificationCategory)
    : "system";
}

function mapTabKey(raw: string): NotificationTabKey {
  return (VALID_TABS as readonly string[]).includes(raw)
    ? (raw as NotificationTabKey)
    : "all";
}

function mapItem(raw: RawNotificationItem): NotificationItem {
  const meta = raw.meta ?? {};
  const amountRaw = (meta as any).amount;
  const amountSignRaw = (meta as any).amount_sign;
  return {
    id: raw.id,
    status: raw.status ?? null,
    category: mapCategory(raw.category),
    isImportant: Boolean(raw.is_important),
    title: raw.title ?? "",
    body: raw.body ?? "",
    sentAt: raw.sent_at,
    dateKey: raw.date_key,
    isRead: Boolean(raw.is_read),
    meta: {
      ...meta,
      amount: typeof amountRaw === "number" ? amountRaw : undefined,
      amountSign:
        amountSignRaw === "positive" || amountSignRaw === "negative"
          ? amountSignRaw
          : undefined,
    },
  };
}

function mapTab(raw: RawNotificationTab): NotificationTab {
  return { key: mapTabKey(raw.key), count: Math.max(0, raw.count | 0) };
}

export interface FetchClientNotificationsParams {
  tab?: NotificationTabKey;
  cursor?: string | null;
  limit?: number;
}

export async function fetchClientNotifications(
  params: FetchClientNotificationsParams = {},
): Promise<NotificationsListResponse> {
  const query = new URLSearchParams();
  if (params.tab) query.set("tab", params.tab);
  if (params.cursor) query.set("cursor", params.cursor);
  if (params.limit && params.limit > 0) {
    query.set("limit", String(Math.min(params.limit, 100)));
  }
  const qs = query.toString();
  const url =
    `${getRestApiOrigin()}/api/v2/notifications` + (qs ? `?${qs}` : "");
  const raw = await authGetJson<RawListResponse>(url);
  return {
    unreadCount: Math.max(0, raw.unread_count | 0),
    tabs: (raw.tabs ?? []).map(mapTab),
    items: (raw.items ?? []).map(mapItem),
    hasMore: Boolean(raw.has_more),
    nextCursor: raw.next_cursor ?? null,
  };
}
