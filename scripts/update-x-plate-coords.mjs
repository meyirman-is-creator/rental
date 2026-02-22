/**
 * One-off script: set latitude/longitude for vehicles with plate_number starting with "x"
 * to points inside the Almaty service zone polygon.
 */
import { readFileSync, writeFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");

const POLYGON_COORDS = [
  { lat: 43.0624032, lng: 77.0746854 },
  { lat: 43.0727722, lng: 77.0894634 },
  { lat: 43.1166791, lng: 77.0861354 },
  { lat: 43.1247261, lng: 77.0914741 },
  { lat: 43.132773, lng: 77.091492 },
  { lat: 43.149663, lng: 77.074728 },
  { lat: 43.171825, lng: 77.046576 },
  { lat: 43.177108, lng: 77.029104 },
  { lat: 43.178252, lng: 77.019673 },
  { lat: 43.188652, lng: 77.003451 },
  { lat: 43.187977, lng: 77.022673 },
  { lat: 43.188072, lng: 77.041071 },
  { lat: 43.197193, lng: 77.043002 },
  { lat: 43.198816, lng: 77.037576 },
  { lat: 43.195515, lng: 77.035178 },
  { lat: 43.194772, lng: 77.033893 },
  { lat: 43.192903, lng: 77.024969 },
  { lat: 43.190126, lng: 77.013006 },
  { lat: 43.189675, lng: 77.006337 },
  { lat: 43.191665, lng: 77.002158 },
  { lat: 43.192859, lng: 76.99999 },
  { lat: 43.1964, lng: 76.989754 },
  { lat: 43.305505, lng: 77.087894 },
  { lat: 43.337476, lng: 77.076344 },
  { lat: 43.354459, lng: 77.052693 },
  { lat: 43.366942, lng: 77.019416 },
  { lat: 43.378925, lng: 76.988198 },
  { lat: 43.383179, lng: 76.933093 },
  { lat: 43.371063, lng: 76.852987 },
  { lat: 43.349426, lng: 76.810982 },
  { lat: 43.308802, lng: 76.781373 },
  { lat: 43.236886, lng: 76.762719 },
  { lat: 43.160884, lng: 76.77477 },
  { lat: 43.1574, lng: 76.780949 },
  { lat: 43.156408, lng: 76.792104 },
  { lat: 43.155534, lng: 76.795622 },
  { lat: 43.152217, lng: 76.798496 },
  { lat: 43.150385, lng: 76.798571 },
  { lat: 43.148804, lng: 76.799846 },
  { lat: 43.149195, lng: 76.804855 },
  { lat: 43.156372, lng: 76.805257 },
  { lat: 43.157456, lng: 76.811983 },
  { lat: 43.153739, lng: 76.81483 },
  { lat: 43.155731, lng: 76.819901 },
  { lat: 43.158198, lng: 76.82115 },
  { lat: 43.161904, lng: 76.823019 },
  { lat: 43.162317, lng: 76.828889 },
  { lat: 43.160645, lng: 76.832167 },
  { lat: 43.161139, lng: 76.83445 },
  { lat: 43.162271, lng: 76.835033 },
  { lat: 43.162499, lng: 76.837149 },
  { lat: 43.160955, lng: 76.839301 },
  { lat: 43.160276, lng: 76.843724 },
  { lat: 43.158716, lng: 76.849197 },
  { lat: 43.157685, lng: 76.850603 },
  { lat: 43.156544, lng: 76.853966 },
  { lat: 43.154236, lng: 76.858158 },
  { lat: 43.150487, lng: 76.860376 },
  { lat: 43.131443, lng: 76.865508 },
  { lat: 43.133086, lng: 76.872212 },
  { lat: 43.136052, lng: 76.878246 },
  { lat: 43.14134, lng: 76.874419 },
  { lat: 43.145548, lng: 76.878771 },
  { lat: 43.146181, lng: 76.884637 },
  { lat: 43.154262, lng: 76.885682 },
  { lat: 43.139201, lng: 76.899336 },
  { lat: 43.13622, lng: 76.896226 },
  { lat: 43.133426, lng: 76.897065 },
  { lat: 43.134985, lng: 76.901509 },
  { lat: 43.130907, lng: 76.902862 },
  { lat: 43.122356, lng: 76.906303 },
  { lat: 43.115576, lng: 76.909569 },
  { lat: 43.102383, lng: 76.90414 },
  { lat: 43.0888135, lng: 76.9045499 },
  { lat: 43.0863063, lng: 76.9049415 },
  { lat: 43.0871315, lng: 76.9099142 },
  { lat: 43.088552, lng: 76.9145867 },
  { lat: 43.092336, lng: 76.9103643 },
  { lat: 43.0959832, lng: 76.908596 },
  { lat: 43.1040112, lng: 76.9094284 },
  { lat: 43.1112872, lng: 76.9118061 },
  { lat: 43.1123629, lng: 76.9135182 },
  { lat: 43.1087005, lng: 76.9157253 },
  { lat: 43.1047386, lng: 76.9193609 },
  { lat: 43.099264, lng: 76.9306738 },
  { lat: 43.1005103, lng: 76.9418359 },
  { lat: 43.0977555, lng: 76.9490583 },
  { lat: 43.0943327, lng: 76.9526878 },
  { lat: 43.0884939, lng: 76.9594854 },
  { lat: 43.0835159, lng: 76.9731796 },
  { lat: 43.0800224, lng: 76.9745433 },
  { lat: 43.0775895, lng: 76.9847009 },
  { lat: 43.0744446, lng: 76.9836102 },
  { lat: 43.0712288, lng: 76.9842495 },
  { lat: 43.0620616, lng: 76.9847098 },
  { lat: 43.0600596, lng: 76.9782265 },
  { lat: 43.0604057, lng: 76.9656944 },
  { lat: 43.0508108, lng: 76.9612312 },
  { lat: 43.0535084, lng: 76.9765513 },
  { lat: 43.0594058, lng: 76.988566 },
  { lat: 43.0675987, lng: 76.9913067 },
  { lat: 43.074032, lng: 76.9904677 },
  { lat: 43.0752676, lng: 76.9915147 },
  { lat: 43.0766847, lng: 76.9919094 },
  { lat: 43.0781019, lng: 76.9933771 },
  { lat: 43.0829084, lng: 76.9940285 },
  { lat: 43.0847481, lng: 76.983615 },
  { lat: 43.0851171, lng: 76.975864 },
  { lat: 43.0869376, lng: 76.9682914 },
  { lat: 43.0927464, lng: 76.9603176 },
  { lat: 43.0990887, lng: 76.9527554 },
  { lat: 43.1034926, lng: 76.943449 },
  { lat: 43.1019628, lng: 76.9346336 },
  { lat: 43.1041982, lng: 76.9270293 },
  { lat: 43.109253, lng: 76.9180937 },
  { lat: 43.1123289, lng: 76.9155438 },
  { lat: 43.1133771, lng: 76.9160845 },
  { lat: 43.1140964, lng: 76.9167325 },
  { lat: 43.1167175, lng: 76.91608 },
  { lat: 43.1205187, lng: 76.9155477 },
  { lat: 43.1374727, lng: 76.9089019 },
  { lat: 43.1437578, lng: 76.9130458 },
  { lat: 43.1524225, lng: 76.9134136 },
  { lat: 43.1671916, lng: 76.9228834 },
  { lat: 43.175944, lng: 76.9311868 },
  { lat: 43.1625382, lng: 76.9719009 },
  { lat: 43.176747, lng: 76.987779 },
  { lat: 43.127261, lng: 77.0718165 },
  { lat: 43.1193107, lng: 77.0719206 },
  { lat: 43.0864384, lng: 77.0688837 },
  { lat: 43.0748913, lng: 77.0681374 },
  { lat: 43.0624032, lng: 77.0746854 },
];

function pointInPolygon(lat, lng, polygon) {
  const n = polygon.length;
  let inside = false;
  let j = n - 1;
  for (let i = 0; i < n; i++) {
    const xi = polygon[i].lng, yi = polygon[i].lat;
    const xj = polygon[j].lng, yj = polygon[j].lat;
    if (((yi > lat) !== (yj > lat)) && (lng < (xj - xi) * (lat - yi) / (yj - yi) + xi)) inside = !inside;
    j = i;
  }
  return inside;
}

// Bbox of polygon
let minLat = 90, maxLat = -90, minLng = 180, maxLng = -180;
for (const p of POLYGON_COORDS) {
  if (p.lat < minLat) minLat = p.lat;
  if (p.lat > maxLat) maxLat = p.lat;
  if (p.lng < minLng) minLng = p.lng;
  if (p.lng > maxLng) maxLng = p.lng;
}

// Deterministic "random" points inside polygon (seed 42)
function mulberry32(seed) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rnd = mulberry32(42);
const pointsInside = [];
for (let i = 0; i < 200; i++) {
  const lat = minLat + rnd() * (maxLat - minLat);
  const lng = minLng + rnd() * (maxLng - minLng);
  if (pointInPolygon(lat, lng, POLYGON_COORDS)) {
    pointsInside.push({
      lat: Math.round(lat * 1e6) / 1e6,
      lng: Math.round(lng * 1e6) / 1e6,
    });
  }
}

const jsonPath = join(root, "shared/constants/carsForMap.json");
const data = JSON.parse(readFileSync(jsonPath, "utf8"));
let idx = 0;
for (const v of data.vehicles) {
  if (v.plate_number && v.plate_number.startsWith("x")) {
    const pt = pointsInside[idx % pointsInside.length];
    idx++;
    v.latitude = pt.lat;
    v.longitude = pt.lng;
  }
}
writeFileSync(jsonPath, JSON.stringify(data, null, 4), "utf8");
console.log("Updated", idx, "vehicles with plate_number starting with 'x'");
