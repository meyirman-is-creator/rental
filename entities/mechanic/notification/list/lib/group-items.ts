import type { MechanicNotificationItem } from "../model/types";

export interface MechanicNotificationGroup {
  head: MechanicNotificationItem;
  items: MechanicNotificationItem[];
}

export interface MechanicNotificationDaySection {
  dateKey: string;
  count: number;
  groups: MechanicNotificationGroup[];
}

/**
 * Свёртывает подряд идущие уведомления с одинаковым status в одну группу,
 * в рамках одного дня. Один проход.
 */
export function groupMechanicNotificationsByDay(
  items: MechanicNotificationItem[],
): MechanicNotificationDaySection[] {
  const sections: MechanicNotificationDaySection[] = [];
  let currentSection: MechanicNotificationDaySection | null = null;
  let currentGroup: MechanicNotificationGroup | null = null;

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
