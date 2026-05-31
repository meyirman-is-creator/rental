"use client";

import { useLayoutEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { ArrowLeft, Bike, Car, Footprints, Zap } from "lucide-react";
import { useMechanicAppHeader } from "@/shared/lib/mechanic-app-header";
import { useAppSelector } from "@/shared/lib/hooks";
import { selectFleetVehicleById } from "@/entities/mechanic/vehicle";
import {
  useClientGeolocation,
  useMechanicDirections,
  type DirectionsProfile,
} from "@/features/mechanic/vehicles/directions";
import { MechanicDirectionsMap } from "@/widgets/mechanic/vehicles/directions";
import styles from "./mechanic-vehicles-directions-page.module.scss";

const PROFILE_OPTIONS: ReadonlyArray<{
  value: DirectionsProfile;
  Icon: typeof Car;
}> = [
  { value: "driving-traffic", Icon: Zap },
  { value: "driving", Icon: Car },
  { value: "walking", Icon: Footprints },
  { value: "cycling", Icon: Bike },
];

export function MechanicVehiclesDirectionsPage() {
  const params = useParams();
  const router = useRouter();
  const t = useTranslations("mechanicVehiclesDirections");
  const { setHeader } = useMechanicAppHeader();

  const id = typeof params?.id === "string" ? params.id : null;
  const selectVehicle = useMemo(() => selectFleetVehicleById(id), [id]);
  const vehicle = useAppSelector(selectVehicle);

  const mapboxAccessToken =
    process.env.NEXT_PUBLIC_MAPBOX_DIRECTORY_ACCESS_TOKEN ?? "";

  const carCoords = useMemo<[number, number] | null>(() => {
    if (!vehicle || vehicle.latitude == null || vehicle.longitude == null) {
      return null;
    }
    return [vehicle.longitude, vehicle.latitude];
  }, [vehicle]);

  const { state: geoState, request: requestGeo } = useClientGeolocation(true);
  const clientCoords =
    geoState.status === "ready" ? geoState.coords : null;

  const [profile, setProfile] = useState<DirectionsProfile>("driving-traffic");
  const directions = useMechanicDirections(clientCoords, carCoords, profile);

  useLayoutEffect(() => {
    setHeader({
      title: t("title"),
      left: (
        <button
          type="button"
          className={styles.headerBackBtn}
          onClick={() => router.back()}
          aria-label={t("back")}
        >
          <ArrowLeft size={20} strokeWidth={1.8} aria-hidden />
        </button>
      ),
      right: <></>,
    });
    return () => setHeader({ title: null, left: null, right: null });
  }, [t, setHeader, router]);

  if (!vehicle) {
    return (
      <div className={styles.container}>
        <div className={styles.message}>{t("notFound")}</div>
      </div>
    );
  }

  if (!carCoords) {
    return (
      <div className={styles.container}>
        <div className={styles.message}>{t("noCarCoords")}</div>
      </div>
    );
  }

  if (geoState.status === "loading" || geoState.status === "idle") {
    return (
      <div className={styles.container}>
        <div className={styles.message}>{t("geoLoading")}</div>
      </div>
    );
  }

  if (geoState.status === "denied") {
    return (
      <div className={styles.container}>
        <div className={styles.message}>{t("geoDenied")}</div>
        <button
          type="button"
          className={styles.retryBtn}
          onClick={requestGeo}
        >
          {t("retry")}
        </button>
      </div>
    );
  }

  if (geoState.status === "unavailable" || geoState.status === "error") {
    return (
      <div className={styles.container}>
        <div className={styles.message}>
          {geoState.status === "unavailable"
            ? t("geoUnavailable")
            : t("geoError")}
        </div>
        <button
          type="button"
          className={styles.retryBtn}
          onClick={requestGeo}
        >
          {t("retry")}
        </button>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.mapWrap}>
        <MechanicDirectionsMap
          from={clientCoords!}
          to={carCoords}
          geometry={
            directions.status === "ready" ? directions.data.geometry : null
          }
          mapboxAccessToken={mapboxAccessToken}
        />

        <div className={styles.profileToggle} role="tablist">
          <div
            className={styles.profileThumb}
            style={{
              width: `calc((100% - 8px) / ${PROFILE_OPTIONS.length})`,
              transform: `translateX(calc(${PROFILE_OPTIONS.findIndex((p) => p.value === profile)} * 100%))`,
            }}
            aria-hidden
          />
          {PROFILE_OPTIONS.map(({ value, Icon }) => {
            const active = value === profile;
            return (
              <button
                key={value}
                type="button"
                role="tab"
                aria-selected={active}
                className={`${styles.profileOption} ${active ? styles.profileOptionActive : ""}`}
                onClick={() => setProfile(value)}
                title={t(`profile.${value}`)}
              >
                <Icon size={16} strokeWidth={2.2} aria-hidden />
                <span className={styles.profileLabel}>
                  {t(`profile.${value}`)}
                </span>
              </button>
            );
          })}
        </div>

        {directions.status === "ready" ? (
          <div className={styles.infoPanel}>
            <span className={styles.infoItem}>
              {t("distance", { km: directions.data.distanceKm })}
            </span>
            <span className={styles.infoDot} aria-hidden />
            <span className={styles.infoItem}>
              {t("duration", { min: directions.data.durationMin })}
            </span>
          </div>
        ) : null}

        {directions.status === "loading" ? (
          <div className={styles.infoPanel}>
            <span className={styles.infoItem}>{t("routeLoading")}</span>
          </div>
        ) : null}

        {directions.status === "error" ? (
          <div className={`${styles.infoPanel} ${styles.infoPanelError}`}>
            <span className={styles.infoItem}>{t("routeError")}</span>
          </div>
        ) : null}
      </div>
    </div>
  );
}
