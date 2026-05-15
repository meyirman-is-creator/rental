export type MechanicNotificationCategory =
  | "inspection"
  | "delivery"
  | "system";

export type MechanicNotificationTabKey =
  | "all"
  | "unread"
  | "important"
  | MechanicNotificationCategory;

export interface MechanicNotificationItem {
  id: string;
  status: string | null;
  category: MechanicNotificationCategory;
  isImportant: boolean;
  title: string;
  body: string;
  sentAt: string;
  dateKey: string;
  isRead: boolean;
  meta: Record<string, unknown>;
}

export interface MechanicNotificationTab {
  key: MechanicNotificationTabKey;
  count: number;
}

export interface MechanicNotificationsListResponse {
  unreadCount: number;
  tabs: MechanicNotificationTab[];
  items: MechanicNotificationItem[];
  hasMore: boolean;
  nextCursor: string | null;
}
