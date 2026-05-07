"use client";

import { useCallback, useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { useAppDispatch, useAppSelector } from "@/shared/lib/hooks";
import {
  fetchInspections,
  selectInspections,
  setInspections,
  setInspectionsConnected,
  setInspectionsLastUpdated,
} from "@/entities/mechanic/inspection";
import { useMechanicHeaderTitle } from "@/features/mechanic/shared";
import {
  MechanicInspectionList,
  type MechanicInspectionsFilter,
} from "@/widgets/mechanic/inspection";
import styles from "./mechanic-inspections-page.module.scss";

export function MechanicInspectionsPage() {
  const t = useTranslations("mechanicInspections");
  const dispatch = useAppDispatch();
  const items = useAppSelector(selectInspections);
  const [filter, setFilter] = useState<MechanicInspectionsFilter>("all");
  const [loading, setLoading] = useState(true);

  useMechanicHeaderTitle(t("title"));

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const next = await fetchInspections();
      dispatch(setInspections(next));
      dispatch(setInspectionsLastUpdated(new Date().toISOString()));
      dispatch(setInspectionsConnected(true));
    } catch {
      dispatch(setInspectionsConnected(false));
    } finally {
      setLoading(false);
    }
  }, [dispatch]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className={styles.wrapper}>
      <MechanicInspectionList
        items={items}
        loading={loading}
        filter={filter}
        onFilterChange={setFilter}
      />
    </div>
  );
}
