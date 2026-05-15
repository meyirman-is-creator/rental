"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { ArrowLeft } from "lucide-react";
import {
  useMechanicInspectionsList,
  useMechanicInspectionsMonths,
  type MechanicInspectionListItem,
} from "@/entities/mechanic/inspection/list";
import { useMechanicInspectionsMonthSelector } from "@/features/mechanic/inspections/list/month-selector";
import { useMechanicHeaderTitle } from "@/features/mechanic/shared";
import { ThemeToggle } from "@/widgets/shared/theme-toggle";
import {
  MechanicInspectionsFilters,
  MechanicInspectionsList,
  MechanicInspectionsMonthPicker,
  MechanicInspectionsMonthStats,
  type MechanicInspectionsListFilter,
} from "@/widgets/mechanic/inspections/list";
import { MechanicInspectionsListSkeleton } from "./mechanic-inspections-list-skeleton";
import styles from "./mechanic-inspections-list-page.module.scss";

function filterInspections(
  items: MechanicInspectionListItem[],
  filter: MechanicInspectionsListFilter,
): MechanicInspectionListItem[] {
  if (filter === "completed") {
    return items.filter((it) => it.status === "COMPLETED");
  }
  if (filter === "inProgress") {
    return items.filter(
      (it) => it.status === "IN_PROGRESS" || it.status === "PENDING",
    );
  }
  return items;
}

export function MechanicInspectionsListPage() {
  const router = useRouter();
  const t = useTranslations("mechanicInspections");
  const tCommon = useTranslations("common");
  const headerLeft = useMemo(
    () => (
      <button
        type="button"
        className={styles.headerBackBtn}
        onClick={() => router.back()}
        aria-label={t("back")}
      >
        <ArrowLeft size={20} strokeWidth={1.8} aria-hidden />
      </button>
    ),
    [router, t],
  );
  const headerRight = useMemo(
    () => <ThemeToggle ariaLabel={tCommon("actions.themeToggle")} />,
    [tCommon],
  );
  useMechanicHeaderTitle(t("title"), {
    left: headerLeft,
    right: headerRight,
  });

  const [filter, setFilter] = useState<MechanicInspectionsListFilter>("all");

  const {
    months,
    defaultSelection,
    loading: monthsLoading,
    error: monthsError,
    refetch: refetchMonths,
  } = useMechanicInspectionsMonths();

  const { selection, selectOption, isSelected } =
    useMechanicInspectionsMonthSelector(defaultSelection);

  const {
    selected,
    inspections,
    loading: listLoading,
    error: listError,
    refetch: refetchList,
  } = useMechanicInspectionsList({
    month: selection?.month ?? null,
    year: selection?.year ?? null,
  });

  const filteredInspections = useMemo(
    () => filterInspections(inspections, filter),
    [inspections, filter],
  );

  if (monthsLoading && months.length === 0) {
    return (
      <div className={styles.container}>
        <MechanicInspectionsListSkeleton busyLabel={t("loading")} />
      </div>
    );
  }

  if (monthsError) {
    return (
      <div className={styles.container}>
        <div className={styles.error}>
          <p>{t("error")}</p>
          <button
            type="button"
            className={styles.retryBtn}
            onClick={refetchMonths}
          >
            {t("retry")}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.scroll}>
        <div className={`${styles.hero} ${styles.rise} ${styles.d1}`}>
          <span className={styles.heroEyebrow}>{t("title")}</span>
          <h2 className={styles.heroTitle}>{t("heroTitle")}</h2>
          <p className={styles.heroSubtitle}>{t("heroSubtitle")}</p>
        </div>

        {months.length > 0 && (
          <div className={`${styles.rise} ${styles.d2}`}>
            <MechanicInspectionsMonthPicker
              months={months}
              isSelected={isSelected}
              onSelect={selectOption}
            />
          </div>
        )}

        {listError ? (
          <div className={styles.error}>
            <p>{t("error")}</p>
            <button
              type="button"
              className={styles.retryBtn}
              onClick={refetchList}
            >
              {t("retry")}
            </button>
          </div>
        ) : listLoading && !selected ? (
          <MechanicInspectionsListSkeleton
            busyLabel={t("loading")}
            withHero={false}
            withMonthPicker={false}
          />
        ) : (
          <>
            {selected && (
              <div className={`${styles.rise} ${styles.d3}`}>
                <MechanicInspectionsMonthStats stats={selected} />
              </div>
            )}

            <div className={`${styles.rise} ${styles.d4}`}>
              <MechanicInspectionsFilters
                value={filter}
                onChange={setFilter}
              />
              <MechanicInspectionsList
                inspections={filteredInspections}
                buildHref={(item) => `/mechanic/inspections/${item.id}`}
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
