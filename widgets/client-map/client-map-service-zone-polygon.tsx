"use client";

/// <reference types="google.maps" />

import React, { useEffect, useRef } from "react";
import { useMap } from "@vis.gl/react-google-maps";
import {
  POLYGON_COORDS,
  BACKGROUND_POLYGON_COORDS,
} from "@/shared/constants/polygon";

export function ClientMapServiceZonePolygon() {
  const map = useMap();
  const polygonsRef = useRef<google.maps.Polygon[]>([]);

  useEffect(() => {
    if (!map) return;

    const clear = () => {
      polygonsRef.current.forEach((p) => p.setMap(null));
      polygonsRef.current = [];
    };

    const draw = () => {
      clear();
      const zoom = map.getZoom() || 10;
      const polys: google.maps.Polygon[] = [];

      if (zoom >= 10) {
        const bg = new google.maps.Polygon({
          paths: [BACKGROUND_POLYGON_COORDS, POLYGON_COORDS],
          strokeWeight: 2,
          strokeColor: "#FF0000",
          strokeOpacity: 0.5,
          fillColor: "#FF0000",
          fillOpacity: 0.12,
        });
        const zone = new google.maps.Polygon({
          paths: POLYGON_COORDS,
          strokeWeight: 2,
          strokeColor: "#000000",
          strokeOpacity: 0.6,
          fillColor: "transparent",
          fillOpacity: 0,
        });
        bg.setMap(map);
        zone.setMap(map);
        polys.push(bg, zone);
      } else {
        const zone = new google.maps.Polygon({
          paths: POLYGON_COORDS,
          strokeWeight: 2,
          strokeColor: "#000000",
          strokeOpacity: 0.8,
          fillColor: "#000000",
          fillOpacity: 0.06,
        });
        zone.setMap(map);
        polys.push(zone);
      }
      polygonsRef.current = polys;
    };

    const grayscaleStyle = [
      { featureType: "poi", elementType: "all", stylers: [{ visibility: "off" }] },
      { featureType: "transit", elementType: "all", stylers: [{ visibility: "off" }] },
      { featureType: "road", elementType: "labels.icon", stylers: [{ visibility: "off" }] },
      { featureType: "administrative", elementType: "labels", stylers: [{ visibility: "off" }] },
    ];
    const styledMap = new google.maps.StyledMapType(grayscaleStyle, {
      name: "Styled",
    });
    map.mapTypes.set("styled_map", styledMap);
    map.setMapTypeId("styled_map");

    draw();
    const listener = map.addListener("zoom_changed", () =>
      setTimeout(draw, 200)
    );
    return () => {
      clear();
      google.maps.event.removeListener(listener);
    };
  }, [map]);

  return null;
}
