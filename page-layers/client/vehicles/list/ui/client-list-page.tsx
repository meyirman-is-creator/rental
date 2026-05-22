"use client";

import React, { useLayoutEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { MdKeyboardArrowDown, MdKeyboardArrowUp } from "react-icons/md";
import { useClientAppHeader } from "@/shared/lib/client-app-header";
import { useAppSelector } from "@/shared/lib/hooks";
import {
  carStatusBucket,
  selectShowcaseVehicles,
  useShowcaseWithPositions,
} from "@/entities/client/vehicle";
import { useSelectVehicleFromList } from "@/features/client/vehicles/list/select-from-list";
import {
  CarListHeader,
  CarList,
  CarListSkeleton,
} from "@/widgets/client/vehicles/list";
import styles from "./client-list-page.module.scss";

export function ClientListPage() {
  const t = useTranslations("clientList");
  const tToolbar = useTranslations("clientList.toolbar");
  const { setHeader } = useClientAppHeader();
  const selectVehicleFromList = useSelectVehicleFromList();
  const [search, setSearch] = useState("");

  useLayoutEffect(() => {
    setHeader({ title: t("title"), left: <></>, right: <></> });
    return () => setHeader({ title: null, left: null, right: null });
  }, [t, setHeader]);
  const [bodyTypes, setBodyTypes] = useState<Set<string>>(new Set());
  const [freeOnly, setFreeOnly] = useState(false);
  const [withoutChauffeur, setWithoutChauffeur] = useState(false);
  const [bodySheetOpen, setBodySheetOpen] = useState(false);
  const [toolbarCollapsed, setToolbarCollapsed] = useState(false);

  const { phase, retry } = useShowcaseWithPositions("default");

  const handleFreeCarClick = selectVehicleFromList;

  const showcaseVehicles = useAppSelector(selectShowcaseVehicles);
  const filteredCars = useMemo(() => {
    let list = showcaseVehicles;
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((c) => c.name.toLowerCase().includes(q));
    }
    if (bodyTypes.size > 0) {
      list = list.filter((c) =>
        bodyTypes.has(String(c.body_type).toUpperCase())
      );
    }
    if (freeOnly) {
      list = list.filter((c) => carStatusBucket(c.status) === "free");
    }
    if (withoutChauffeur) {
      list = list.filter(
        (c) => c.chauffeur?.rental_driver_mode !== "CHAUFFEUR_ONLY",
      );
    }
    return list;
  }, [showcaseVehicles, search, bodyTypes, freeOnly, withoutChauffeur]);

  return (
    <div className={styles.container}>
      <div
        className={`${styles.toolbar} ${toolbarCollapsed ? styles.toolbarCollapsed : ""}`}
      >
        <CarListHeader
          search={search}
          onSearchChange={setSearch}
          bodyTypes={bodyTypes}
          onBodyTypesChange={setBodyTypes}
          freeOnly={freeOnly}
          onFreeOnlyChange={setFreeOnly}
          withoutChauffeur={withoutChauffeur}
          onWithoutChauffeurChange={setWithoutChauffeur}
          bodySheetOpen={bodySheetOpen}
          onBodySheetOpenChange={setBodySheetOpen}
        />

        {phase === "ready" && (
          <p className={styles.carCount}>
            {t("availableCars", { count: filteredCars.length })}
          </p>
        )}
      </div>

      <button
        type="button"
        className={styles.toolbarToggle}
        onClick={() => setToolbarCollapsed((v) => !v)}
        aria-expanded={!toolbarCollapsed}
      >
        {toolbarCollapsed ? (
          <>
            <MdKeyboardArrowDown size={16} aria-hidden />
            {tToolbar("expand")}
          </>
        ) : (
          <>
            <MdKeyboardArrowUp size={16} aria-hidden />
            {tToolbar("collapse")}
          </>
        )}
      </button>

      {phase === "loading" && <CarListSkeleton />}

      {phase === "error" && (
        <div className={styles.errorState}>
          <p className={styles.errorText}>{t("loadError")}</p>
          <button
            type="button"
            className={styles.retryButton}
            onClick={retry}
          >
            {t("retry")}
          </button>
        </div>
      )}

      {phase === "ready" && (
        <CarList cars={filteredCars} onFreeCarClick={handleFreeCarClick} />
      )}
    </div>
  );
}
