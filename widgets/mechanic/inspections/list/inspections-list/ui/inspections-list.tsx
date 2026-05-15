"use client";

import React from "react";
import { useTranslations } from "next-intl";
import type { MechanicInspectionListItem } from "@/entities/mechanic/inspection/list";
import { MechanicInspectionCard } from "@/widgets/mechanic/inspections/list/inspection-card";
import styles from "@/page-layers/mechanic/inspections/list/ui/mechanic-inspections-list-page.module.scss";

interface MechanicInspectionsListProps {
  inspections: MechanicInspectionListItem[];
  buildHref?: (item: MechanicInspectionListItem) => string | undefined;
}

export function MechanicInspectionsList({
  inspections,
  buildHref,
}: MechanicInspectionsListProps) {
  const t = useTranslations("mechanicInspections");

  return (
    <div className={styles.inspectionsSection}>
      <p className={styles.inspectionsTitle}>{t("sectionTitle")}</p>

      {inspections.length === 0 ? (
        <div className={styles.inspectionsEmpty}>{t("empty")}</div>
      ) : (
        <div className={styles.inspectionsList}>
          {inspections.map((item) => (
            <MechanicInspectionCard
              key={item.id}
              inspection={item}
              href={buildHref?.(item)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
