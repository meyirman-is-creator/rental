"use client";

import { useCallback, useMemo, useState } from "react";
import type { MechanicInspectionListItem } from "@/entities/mechanic/inspection/list";

export type InspectionsListFilter = "all" | "inProgress" | "completed";

interface UseInspectionsFilterResult {
  filter: InspectionsListFilter;
  setFilter: (value: InspectionsListFilter) => void;
  /** Отфильтрованный список согласно текущему `filter`. */
  filtered: MechanicInspectionListItem[];
}

// User-action: выбор фильтра «все / в процессе / завершённые» в истории
// осмотров. Хранит текущий выбор и отдаёт готовый отфильтрованный массив.
// `inProgress` включает как IN_USE, так и PENDING — механик хочет видеть
// оба «незавершённых» состояния в одной вкладке.
export function useInspectionsFilter(
  items: MechanicInspectionListItem[],
  initial: InspectionsListFilter = "all",
): UseInspectionsFilterResult {
  const [filter, setFilterState] = useState<InspectionsListFilter>(initial);

  const setFilter = useCallback((value: InspectionsListFilter) => {
    setFilterState(value);
  }, []);

  const filtered = useMemo(() => {
    if (filter === "completed") {
      return items.filter((it) => it.status === "COMPLETED");
    }
    if (filter === "inProgress") {
      return items.filter(
        (it) => it.status === "IN_USE" || it.status === "PENDING",
      );
    }
    return items;
  }, [items, filter]);

  return { filter, setFilter, filtered };
}
