"use client";

import { useCallback, useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import {
  fetchInspectionById,
  type InspectionItem,
} from "@/entities/mechanic/inspection";
import { useMechanicHeaderTitle } from "@/features/mechanic/shared";
import { MechanicInspectionDetail } from "@/widgets/mechanic/inspection";
import styles from "./mechanic-inspection-detail-page.module.scss";

export function MechanicInspectionDetailPage({
  inspectionId,
}: {
  inspectionId: string;
}) {
  const t = useTranslations("mechanicInspectionDetail");

  const [item, setItem] = useState<InspectionItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useMechanicHeaderTitle(t("title"));

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchInspectionById(inspectionId);
      setItem(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }, [inspectionId]);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading) {
    return <div className={styles.loading}>{t("loading")}</div>;
  }

  if (error || !item) {
    return <div className={styles.error}>{error ?? t("error")}</div>;
  }

  return (
    <div className={styles.wrapper}>
      <MechanicInspectionDetail item={item} />
    </div>
  );
}
