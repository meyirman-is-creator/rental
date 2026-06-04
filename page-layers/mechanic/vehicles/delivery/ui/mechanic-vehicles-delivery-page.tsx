"use client";

import { useCallback, useLayoutEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { useMechanicAppHeader } from "@/shared/lib/mechanic-app-header";
import { useAppSelector } from "@/shared/lib/hooks";
import {
  selectFleetDeliveryGroup,
  type FleetVehicle,
} from "@/entities/mechanic/vehicle";
import {
  useAcceptDelivery,
  useMarkDelivered,
  useOpenDeliveryOnMap,
  useOpenDeliveryDestinationOnMap,
} from "@/features/mechanic/vehicles/delivery";
import {
  DeliveryFindNearestFab,
  DeliveryFindNearestPicker,
  useDeliveryFindNearestPicker,
} from "@/features/mechanic/vehicles/delivery/find-nearest";
import {
  useHandoffToMap,
  useRefreshFleet,
} from "@/features/mechanic/vehicles/list";
import {
  MechanicDeliveryList,
  MechanicDeliveryListError,
} from "@/widgets/mechanic/vehicles/delivery";
import styles from "./mechanic-vehicles-delivery-page.module.scss";

export function MechanicVehiclesDeliveryPage() {
  const t = useTranslations("mechanicVehiclesDelivery");
  const { setHeader } = useMechanicAppHeader();

  const vehicles = useAppSelector(selectFleetDeliveryGroup);

  const { accept, pendingId: acceptPending } = useAcceptDelivery();
  const { markDelivered, pendingId: deliverPending } = useMarkDelivered();
  const openOnMap = useOpenDeliveryOnMap();
  const openDestination = useOpenDeliveryDestinationOnMap();
  const handoffToMap = useHandoffToMap();
  const handleDrawRoute = useCallback(
    (vehicle: FleetVehicle) => {
      handoffToMap(vehicle.id);
    },
    [handoffToMap],
  );
  const { refresh, error } = useRefreshFleet();

  const [actionError, setActionError] = useState<string | null>(null);

  const pendingId = acceptPending ?? deliverPending;

  const findNearestPicker = useDeliveryFindNearestPicker();

  useLayoutEffect(() => {
    setHeader({ title: t("title"), left: <></>, right: <></> });
    return () => setHeader({ title: null, left: null, right: null });
  }, [t, setHeader]);

  const handleAccept = useCallback(
    async (vehicle: FleetVehicle) => {
      setActionError(null);
      const ok = await accept(vehicle.rentalId);
      if (!ok) {
        setActionError(t("loadError"));
        return;
      }
      void refresh();
    },
    [accept, refresh, t],
  );

  const handleMarkDelivered = useCallback(
    async (vehicle: FleetVehicle) => {
      setActionError(null);
      const ok = await markDelivered(vehicle.id);
      if (!ok) {
        setActionError(t("loadError"));
        return;
      }
      void refresh();
    },
    [markDelivered, refresh, t],
  );

  const handleRetry = useCallback(() => {
    setActionError(null);
    void refresh();
  }, [refresh]);

  const displayedError = actionError ?? error;

  return (
    <div className={styles.container}>
      {displayedError ? (
        <MechanicDeliveryListError
          message={displayedError}
          onRetry={handleRetry}
        />
      ) : (
        <MechanicDeliveryList
          vehicles={vehicles}
          pendingId={pendingId}
          onAccept={handleAccept}
          onMarkDelivered={handleMarkDelivered}
          onOpenOnMap={openOnMap}
          onOpenDestination={openDestination}
          onDrawRoute={handleDrawRoute}
        />
      )}

      {findNearestPicker.isOpen ? (
        <DeliveryFindNearestPicker
          onCancel={findNearestPicker.close}
          onSearch={findNearestPicker.search}
        />
      ) : (
        <DeliveryFindNearestFab onClick={findNearestPicker.open} />
      )}
    </div>
  );
}
