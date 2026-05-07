"use client";

import dynamic from "next/dynamic";
import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useAppSelector } from "@/shared/lib/hooks";
import { selectMechanicCars } from "@/entities/mechanic/car";
import { selectDeliveryItems } from "@/entities/mechanic/delivery";
import { useMechanicHeaderTitle } from "@/features/mechanic/shared";
import {
  MECHANIC_MAP_DEFAULT_VIEW_STATE,
  type MechanicMapViewState,
} from "@/widgets/mechanic/map";
import styles from "./mechanic-map-page.module.scss";

const MechanicMapView = dynamic(
  () =>
    import("@/widgets/mechanic/map/map-view/ui/mechanic-map-view").then(
      (mod) => mod.MechanicMapView,
    ),
  { ssr: false },
);

export function MechanicMapPage() {
  const t = useTranslations("mechanicMap");
  const router = useRouter();
  const cars = useAppSelector(selectMechanicCars);
  const deliveries = useAppSelector(selectDeliveryItems);

  const [viewState, setViewState] = useState<MechanicMapViewState>(
    MECHANIC_MAP_DEFAULT_VIEW_STATE,
  );

  useMechanicHeaderTitle(t("title"));

  const token = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN_MECHANIC_MAP ?? "";

  const handleCarClick = useCallback(
    (car: { id: string }) => {
      router.push(`/mechanic/cars/${car.id}`);
    },
    [router],
  );

  const handleDeliveryClick = useCallback(() => {
    router.push("/mechanic/delivery");
  }, [router]);

  return (
    <div className={styles.wrapper}>
      <div className={styles.body}>
        {!token ? (
          <div className={styles.error}>{t("error")}</div>
        ) : (
          <MechanicMapView
            viewState={viewState}
            onMove={(evt) =>
              setViewState({
                latitude: evt.viewState.latitude,
                longitude: evt.viewState.longitude,
                zoom: evt.viewState.zoom,
              })
            }
            cars={cars}
            deliveries={deliveries}
            onCarClick={handleCarClick}
            onDeliveryClick={handleDeliveryClick}
            mapboxAccessToken={token}
          />
        )}
      </div>
    </div>
  );
}
