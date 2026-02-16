"use client";

import React from "react";
import { AdvancedMarker } from "@vis.gl/react-google-maps";
import { useTranslations } from "next-intl";
import styles from "@/page-layers/client-map/ui/client-map-page.module.scss";

type UserPosition = { lat: number; lng: number };

export function ClientMapUserLocationMarker({
  position,
}: {
  position: UserPosition | null;
}) {
  const t = useTranslations("clientMap");

  if (!position) return null;

  return (
    <AdvancedMarker
      position={position}
      title={t("myLocation")}
      zIndex={100}
    >
      <div className={styles.userLocationDot} aria-hidden />
    </AdvancedMarker>
  );
}
