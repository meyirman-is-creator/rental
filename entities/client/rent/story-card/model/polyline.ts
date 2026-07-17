// Декодер Google encoded polyline (precision 5) — стандарт для маршрутов
// mapbox/google/osrm. Написан руками, ~30 строк, чтобы не тащить
// @mapbox/polyline из-за одной функции.

export function decodePolyline(
  str: string,
  precision = 5,
): Array<[number, number]> {
  const factor = Math.pow(10, precision);
  let index = 0;
  let lat = 0;
  let lng = 0;
  const coords: Array<[number, number]> = [];

  while (index < str.length) {
    let shift = 0;
    let result = 0;
    let byte: number;

    do {
      byte = str.charCodeAt(index++) - 63;
      result |= (byte & 0x1f) << shift;
      shift += 5;
    } while (byte >= 0x20);
    lat += (result & 1) !== 0 ? ~(result >> 1) : result >> 1;

    shift = 0;
    result = 0;
    do {
      byte = str.charCodeAt(index++) - 63;
      result |= (byte & 0x1f) << shift;
      shift += 5;
    } while (byte >= 0x20);
    lng += (result & 1) !== 0 ? ~(result >> 1) : result >> 1;

    coords.push([lng / factor, lat / factor]);
  }
  return coords;
}
