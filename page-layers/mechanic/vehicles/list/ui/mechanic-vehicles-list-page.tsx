"use client";

import { useCallback, useLayoutEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { useMechanicAppHeader } from "@/shared/lib/mechanic-app-header";
import { useAppSelector } from "@/shared/lib/hooks";
import { selectFleetVehicles } from "@/entities/mechanic/vehicle";
import {
  applyVehiclesFilter,
  applyVehiclesSearch,
  useRefreshFleet,
  useSelectVehicleFromList,
  type VehiclesFilter,
} from "@/features/mechanic/vehicles/list";
import {
  MechanicVehicleList,
  MechanicVehicleListError,
  MechanicVehicleToolbar,
} from "@/widgets/mechanic/vehicles/list";
import styles from "./mechanic-vehicles-list-page.module.scss";

export function MechanicVehiclesListPage() {
  const t = useTranslations("mechanicVehiclesList");
  const { setHeader } = useMechanicAppHeader();

  const vehicles = useAppSelector(selectFleetVehicles);
  const selectFromList = useSelectVehicleFromList();
  const { refresh, error } = useRefreshFleet();

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<VehiclesFilter>("all");
  const [collapsed, setCollapsed] = useState(false);

  useLayoutEffect(() => {
    setHeader({ title: t("title"), left: <></>, right: <></> });
    return () => setHeader({ title: null, left: null, right: null });
  }, [t, setHeader]);

  const filtered = useMemo(() => {
    const byFilter = applyVehiclesFilter(vehicles, filter);
    return applyVehiclesSearch(byFilter, search);
  }, [vehicles, filter, search]);

  const handleRetry = useCallback(() => {
    void refresh();
  }, [refresh]);

  return (
    <div className={styles.container}>
      <MechanicVehicleToolbar
        search={search}
        onSearchChange={setSearch}
        filter={filter}
        onFilterChange={setFilter}
        vehicles={vehicles}
        filteredCount={filtered.length}
        collapsed={collapsed}
        onCollapseToggle={() => setCollapsed((v) => !v)}
      />

      {error ? (
        <MechanicVehicleListError message={error} onRetry={handleRetry} />
      ) : (
        <MechanicVehicleList vehicles={filtered} onSelect={selectFromList} />
      )}
    </div>
  );
}
