import { authGetJson } from "@/entities/auth/session";
import { getRestApiOrigin } from "@/shared/network";
import type {
  MechanicNotificationCategory,
  MechanicNotificationItem,
  MechanicNotificationTab,
  MechanicNotificationTabKey,
  MechanicNotificationsListResponse,
} from "../model/types";

interface RawItem {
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

interface RawTab {
  key: string;
  count: number;
}

interface RawListResponse {
  unread_count: number;
  tabs: RawTab[];
  items: RawItem[];
  has_more: boolean;
  next_cursor: string | null;
}

const VALID_CATEGORIES: readonly MechanicNotificationCategory[] = [
  "inspection",
  "delivery",
  "system",
];

const VALID_TABS: readonly MechanicNotificationTabKey[] = [
  "all",
  "unread",
  "important",
  ...VALID_CATEGORIES,
];

function mapCategory(raw: string): MechanicNotificationCategory {
  return (VALID_CATEGORIES as readonly string[]).includes(raw)
    ? (raw as MechanicNotificationCategory)
    : "system";
}

function mapTabKey(raw: string): MechanicNotificationTabKey {
  return (VALID_TABS as readonly string[]).includes(raw)
    ? (raw as MechanicNotificationTabKey)
    : "all";
}

function mapItem(raw: RawItem): MechanicNotificationItem {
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
    meta: raw.meta ?? {},
  };
}

function mapTab(raw: RawTab): MechanicNotificationTab {
  return { key: mapTabKey(raw.key), count: Math.max(0, raw.count | 0) };
}

export interface FetchMechanicNotificationsParams {
  tab?: MechanicNotificationTabKey;
  cursor?: string | null;
  limit?: number;
}

export async function fetchMechanicNotifications(
  params: FetchMechanicNotificationsParams = {},
): Promise<MechanicNotificationsListResponse> {
  const query = new URLSearchParams();
  if (params.tab) query.set("tab", params.tab);
  if (params.cursor) query.set("cursor", params.cursor);
  if (params.limit && params.limit > 0) {
    query.set("limit", String(Math.min(params.limit, 100)));
  }
  const qs = query.toString();
  const url =
    `${getRestApiOrigin()}/api/v2/mechanic-notifications` +
    (qs ? `?${qs}` : "");
  const raw = await authGetJson<RawListResponse>(url);
  return {
    unreadCount: Math.max(0, raw.unread_count | 0),
    tabs: (raw.tabs ?? []).map(mapTab),
    items: (raw.items ?? []).map(mapItem),
    hasMore: Boolean(raw.has_more),
    nextCursor: raw.next_cursor ?? null,
  };
}
