"use client";

import MapGL, { MapProvider } from "react-map-gl/mapbox";
import "mapbox-gl/dist/mapbox-gl.css";
import { ClientMapServiceZonePolygonMapbox } from "@/widgets/client-map/client-map-service-zone-polygon-mapbox";
import { UploadDocumentCarMarker } from "./upload-document-car-marker";

const MAPBOX_STYLE = "mapbox://styles/mapbox/streets-v12";

const ZOOM = { MIN: 10, MAX: 18, DEFAULT: 12 } as const;
const BOUNDS: [[number, number], [number, number]] = [
  [75, 42],
  [79, 44],
];

interface Vehicle {
  id: string;
  name: string;
  plate_number: string;
  latitude: number;
  longitude: number;
}

interface UploadDocumentMapboxProps {
  vehicles: Vehicle[];
  mapboxAccessToken: string;
}

export function UploadDocumentMapbox({
  vehicles,
  mapboxAccessToken,
}: UploadDocumentMapboxProps) {
  return (
    <MapProvider>
      <MapGL
        id="upload-doc-map"
        mapboxAccessToken={mapboxAccessToken}
        initialViewState={{
          longitude: 76.9,
          latitude: 43.24,
          zoom: ZOOM.DEFAULT,
        }}
        minZoom={ZOOM.MIN}
        maxZoom={ZOOM.MAX}
        maxBounds={BOUNDS}
        mapStyle={MAPBOX_STYLE}
        attributionControl={false}
        interactive={true}
        dragPan={true}
        scrollZoom={true}
        doubleClickZoom={true}
        touchZoomRotate={true}
        style={{ width: "100%", height: "100%" }}
        dragRotate={false}
      >
        <ClientMapServiceZonePolygonMapbox />
        {vehicles.map((v) => (
          <UploadDocumentCarMarker key={v.id} vehicle={v} />
        ))}
      </MapGL>
    </MapProvider>
  );
}
