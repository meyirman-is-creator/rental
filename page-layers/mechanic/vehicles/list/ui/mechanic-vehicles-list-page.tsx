"use client";

import { useCallback, useLayoutEffect, useMemo, useState } from "react";
import { useMechanicAppHeader } from "@/shared/lib/mechanic-app-header";
import { useAppSelector } from "@/shared/lib/hooks";
import { selectUser } from "@/entities/auth/session";
import {
  selectFleetVehicles,
  type FleetVehicle,
} from "@/entities/mechanic/vehicle";
import {
  applyVehiclesFilter,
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
  const { setHeader } = useMechanicAppHeader();

  const vehicles = useAppSelector(selectFleetVehicles);
  const user = useAppSelector(selectUser);
  // У механика уже есть активный осмотр? Бэк отдаёт его в
  // `user.activeInspection` (см. middleware/v3-логику навбара).
  // Пока он не закрыт, новый осмотр принять нельзя — кнопки приёма
  // на карточках видны, но залочены в сером стиле.
  const hasActiveInspection = !!user?.activeInspection?.id;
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

  const [filter, setFilter] = useState<VehiclesFilter>("all");
  const [search, setSearch] = useState("");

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

  // Список машин — full-bleed экран, app-header не нужен. Гасим его на
  // время монтирования (тот же приём, что у map-страницы). На unmount
  // возвращаем дефолтное состояние, чтобы соседние страницы получили
  // привычный header.
  useLayoutEffect(() => {
    setHeader({ title: null, left: null, right: null, hidden: true });
    return () =>
      setHeader({ title: null, left: null, right: null, hidden: false });
  }, [setHeader]);

  const filtered = useMemo(() => {
    const byFilter = applyVehiclesFilter(vehicles, filter);
    const q = search.trim().toLowerCase();
    if (!q) return byFilter;
    return byFilter.filter(
      (v) =>
        v.name.toLowerCase().includes(q) ||
        v.plateNumber.toLowerCase().includes(q),
    );
  }, [vehicles, filter, search]);

  const handleRetry = useCallback(() => {
    void refresh();
  }, [refresh]);

  return (
    <div className={styles.container}>
      <MechanicVehicleToolbar
        filter={filter}
        onFilterChange={setFilter}
        vehicles={vehicles}
        filteredCount={filtered.length}
        search={search}
        onSearchChange={setSearch}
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
          acceptDisabled={hasActiveInspection}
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
