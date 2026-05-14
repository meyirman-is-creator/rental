import type { NotificationCategory } from "../model/types";

export interface NotificationCategoryMeta {
  /** Цвет фона иконки. */
  bg: string;
  /** Цвет самой иконки. */
  fg: string;
  /** Цвет "чипа" категории (мини-лейбл над title). */
  chipColor: string;
}

/**
 * Палитра категорий — на CSS-переменных дизайн-системы.
 * Автоматически адаптируется к light/dark темам.
 *  - finance / guarantor / application / verification → success-зелёный
 *  - promo / booking / trip / fuel / rental / system  → brand-orange accent
 */
const CATEGORY_META: Record<NotificationCategory, NotificationCategoryMeta> = {
  finance: {
    bg: "var(--success-soft)",
    fg: "var(--success)",
    chipColor: "var(--success)",
  },
  trip: {
    bg: "var(--accent-tint)",
    fg: "var(--accent)",
    chipColor: "var(--accent)",
  },
  promo: {
    bg: "var(--accent-tint)",
    fg: "var(--accent)",
    chipColor: "var(--accent)",
  },
  booking: {
    bg: "var(--accent-tint)",
    fg: "var(--accent)",
    chipColor: "var(--accent)",
  },
  fuel: {
    bg: "var(--surface-2)",
    fg: "var(--text-2)",
    chipColor: "var(--text-2)",
  },
  rental: {
    bg: "var(--accent-tint)",
    fg: "var(--accent)",
    chipColor: "var(--accent)",
  },
  guarantor: {
    bg: "var(--success-soft)",
    fg: "var(--success)",
    chipColor: "var(--success)",
  },
  application: {
    bg: "var(--success-soft)",
    fg: "var(--success)",
    chipColor: "var(--success)",
  },
  verification: {
    bg: "var(--success-soft)",
    fg: "var(--success)",
    chipColor: "var(--success)",
  },
  system: {
    bg: "var(--surface-2)",
    fg: "var(--text-2)",
    chipColor: "var(--text-2)",
  },
};

export function getCategoryMeta(
  category: NotificationCategory,
): NotificationCategoryMeta {
  return CATEGORY_META[category] ?? CATEGORY_META.system;
}
