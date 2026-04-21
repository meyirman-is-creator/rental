import type { NotificationItem } from "../model/types";

export interface NotificationGroup {
  /** Лидирующий элемент группы (для отображения). */
  head: NotificationItem;
  /** Все элементы группы по возрастанию (включая head первым). */
  items: NotificationItem[];
}

export interface NotificationDaySection {
  dateKey: string;
  count: number;
  groups: NotificationGroup[];
}

/**
 * Свёртывает подряд идущие уведомления с одинаковым status в одну группу.
 * Работает в рамках одного дня. Алгоритм — один проход.
 */
export function groupNotificationsByDay(
  items: NotificationItem[],
): NotificationDaySection[] {
  const sections: NotificationDaySection[] = [];
  let currentSection: NotificationDaySection | null = null;
  let currentGroup: NotificationGroup | null = null;

  for (const item of items) {
    if (!currentSection || currentSection.dateKey !== item.dateKey) {
      currentSection = { dateKey: item.dateKey, count: 0, groups: [] };
      sections.push(currentSection);
      currentGroup = null;
    }
    currentSection.count += 1;

    const sameAsPrev =
      currentGroup !== null &&
      currentGroup.head.status != null &&
      currentGroup.head.status === item.status;

    if (sameAsPrev && currentGroup) {
      currentGroup.items.push(item);
    } else {
      currentGroup = { head: item, items: [item] };
      currentSection.groups.push(currentGroup);
    }
  }

  return sections;
}
