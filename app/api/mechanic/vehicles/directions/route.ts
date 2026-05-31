import { NextRequest, NextResponse } from "next/server";

const COORD_RE = /^-?\d+(\.\d+)?,-?\d+(\.\d+)?$/;

const ALLOWED_PROFILES = [
  "driving-traffic",
  "driving",
  "walking",
  "cycling",
] as const;
type Profile = (typeof ALLOWED_PROFILES)[number];

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const from = searchParams.get("from");
  const to = searchParams.get("to");
  const profileRaw = searchParams.get("profile") ?? "driving-traffic";

  if (!from || !to) {
    return NextResponse.json(
      { error: "Параметры from и to обязательны (формат lon,lat)" },
      { status: 400 },
    );
  }

  if (!COORD_RE.test(from) || !COORD_RE.test(to)) {
    return NextResponse.json(
      { error: "Координаты должны быть в формате lon,lat" },
      { status: 400 },
    );
  }

  if (!ALLOWED_PROFILES.includes(profileRaw as Profile)) {
    return NextResponse.json(
      { error: "Недопустимый profile" },
      { status: 400 },
    );
  }
  const profile = profileRaw as Profile;

  const token = process.env.NEXT_PUBLIC_MAPBOX_DIRECTORY_ACCESS_TOKEN;
  if (!token) {
    return NextResponse.json(
      { error: "Mapbox token не сконфигурирован на сервере" },
      { status: 500 },
    );
  }

  const url =
    `https://api.mapbox.com/directions/v5/mapbox/${profile}/${from};${to}` +
    `?geometries=geojson&overview=full&language=ru&access_token=${token}`;

  try {
    const res = await fetch(url, { cache: "no-store" });
    const data = await res.json();

    if (data.code !== "Ok" || !data.routes?.length) {
      return NextResponse.json(
        { error: "Маршрут не найден", code: data.code ?? "Unknown" },
        { status: 404 },
      );
    }

    const route = data.routes[0];
    return NextResponse.json({
      geometry: route.geometry,
      distanceKm: +(route.distance / 1000).toFixed(1),
      durationMin: Math.round(route.duration / 60),
    });
  } catch {
    return NextResponse.json(
      { error: "Ошибка запроса к Mapbox" },
      { status: 502 },
    );
  }
}
