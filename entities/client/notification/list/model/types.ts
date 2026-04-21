export type NotificationCategory =
  | "finance"
  | "trip"
  | "promo"
  | "booking"
  | "fuel"
  | "rental"
  | "guarantor"
  | "application"
  | "verification"
  | "system";

export type NotificationTabKey =
  | "all"
  | "unread"
  | "important"
  | NotificationCategory;

export interface NotificationItem {
  id: string;
  status: string | null;
  category: NotificationCategory;
  isImportant: boolean;
  title: string;
  body: string;
  sentAt: string;
  dateKey: string;
  isRead: boolean;
  meta: {
    amount?: number;
    amountSign?: "positive" | "negative";
    [key: string]: unknown;
  };
}

export interface NotificationTab {
  key: NotificationTabKey;
  count: number;
}

export interface NotificationsListResponse {
  unreadCount: number;
  tabs: NotificationTab[];
  items: NotificationItem[];
  hasMore: boolean;
  nextCursor: string | null;
}
