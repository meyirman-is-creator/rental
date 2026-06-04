"use client";

import { useCallback, useLayoutEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { useMechanicAppHeader } from "@/shared/lib/mechanic-app-header";
import { useAppSelector } from "@/shared/lib/hooks";
import {
  selectFleetVehicles,
  type FleetVehicle,
} from "@/entities/mechanic/vehicle";
import {
  applyVehiclesFilter,
  applyVehiclesSearch,
  useAcceptInspection,
  useHandoffToMap,
  useRefreshFleet,
  useSelectVehicleFromList,
  type VehiclesFilter,
} from "@/features/mechanic/vehicles/list";
import {
  useAcceptDelivery,
  useMarkDelivered,
  useOpenDeliveryOnMap,
  useOpenDeliveryDestinationOnMap,
} from "@/features/mechanic/vehicles/delivery";
import {
  ListFindNearestFab,
  ListFindNearestPicker,
  useListFindNearestPicker,
} from "@/features/mechanic/vehicles/list/find-nearest";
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
  const handoffToMap = useHandoffToMap();
  const acceptInspection = useAcceptInspection();
  const { refresh, error } = useRefreshFleet();

  const handleDrawRoute = useCallback(
    (vehicle: FleetVehicle) => {
      handoffToMap(vehicle.id);
    },
    [handoffToMap],
  );

  const handleAccept = useCallback(
    (vehicle: FleetVehicle) => {
      void acceptInspection.accept(vehicle.id);
    },
    [acceptInspection],
  );

  const acceptPendingId =
    acceptInspection.state.stage === "sending"
      ? acceptInspection.state.carId
      : null;

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<VehiclesFilter>("all");

  // delivery handlers (карточки доставки в списке)
  const acceptDelivery = useAcceptDelivery();
  const markDelivered = useMarkDelivered();
  const openOnMap = useOpenDeliveryOnMap();
  const openDestination = useOpenDeliveryDestinationOnMap();
  const handleDeliveryAccept = useCallback(
    async (vehicle: FleetVehicle) => {
      const ok = await acceptDelivery.accept(vehicle.rentalId);
      if (ok) void refresh();
    },
    [acceptDelivery, refresh],
  );
  const handleDeliveryMarkDelivered = useCallback(
    async (vehicle: FleetVehicle) => {
      const ok = await markDelivered.markDelivered(vehicle.id);
      if (ok) void refresh();
    },
    [markDelivered, refresh],
  );
  const deliveryPendingId =
    acceptDelivery.pendingId ?? markDelivered.pendingId ?? null;

  const findNearestPicker = useListFindNearestPicker(setFilter);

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
      />

      {error ? (
        <MechanicVehicleListError message={error} onRetry={handleRetry} />
      ) : (
        <MechanicVehicleList
          vehicles={filtered}
          onSelect={selectFromList}
          onDrawRoute={handleDrawRoute}
          onAcceptInspection={handleAccept}
          acceptPendingId={acceptPendingId}
          delivery={{
            pendingId: deliveryPendingId,
            onAccept: handleDeliveryAccept,
            onMarkDelivered: handleDeliveryMarkDelivered,
            onOpenOnMap: openOnMap,
            onOpenDestination: openDestination,
          }}
        />
      )}

      {findNearestPicker.isOpen ? (
        <ListFindNearestPicker
          onCancel={findNearestPicker.close}
          onSearch={findNearestPicker.search}
        />
      ) : (
        <ListFindNearestFab onClick={findNearestPicker.open} />
      )}
    </div>
  );
}
