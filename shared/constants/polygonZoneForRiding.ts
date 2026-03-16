// Зона езды (можно ездить; граница зоны как в webview map.json)
// GeoJSON [lng, lat] -> { lat, lng }
import mapGeoJSON from "./map.json";

const coords = (
  mapGeoJSON as { features: Array<{ geometry: { coordinates: number[][][] } }> }
).features[0]?.geometry?.coordinates?.[0] ?? [];

export const POLYGON_ZONE_FOR_RIDING = coords.map(([lng, lat]) => ({ lat, lng }));

