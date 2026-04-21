import type { NotificationCategory } from "../model/types";

export interface NotificationCategoryMeta {
  /** Цвет фона иконки. */
  bg: string;
  /** Цвет самой иконки. */
  fg: string;
  /** Цвет "чипа" категории (мини-лейбл над title). */
  chipColor: string;
}

const CATEGORY_META: Record<NotificationCategory, NotificationCategoryMeta> = {
  finance: { bg: "#e8f5ec", fg: "#1b8732", chipColor: "#1b8732" },
  trip: { bg: "#eef2f7", fg: "#1f2937", chipColor: "#1f2937" },
  promo: { bg: "#fff3e6", fg: "#b25600", chipColor: "#b25600" },
  booking: { bg: "#f4eee6", fg: "#8a6a3d", chipColor: "#8a6a3d" },
  fuel: { bg: "#eef2f7", fg: "#1f2937", chipColor: "#1f2937" },
  rental: { bg: "#eef2f7", fg: "#1f2937", chipColor: "#1f2937" },
  guarantor: { bg: "#e8f5ec", fg: "#1b8732", chipColor: "#1b8732" },
  application: { bg: "#e8f5ec", fg: "#1b8732", chipColor: "#1b8732" },
  verification: { bg: "#e8f5ec", fg: "#1b8732", chipColor: "#1b8732" },
  system: { bg: "#eef2f7", fg: "#1f2937", chipColor: "#1f2937" },
};

export function getCategoryMeta(
  category: NotificationCategory,
): NotificationCategoryMeta {
  return CATEGORY_META[category] ?? CATEGORY_META.system;
}
