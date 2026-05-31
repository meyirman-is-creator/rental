import { NextRequest, NextResponse } from "next/server";

const ALLOWED_PROFILES = [
  "driving-traffic",
  "driving",
  "walking",
  "cycling",
] as const;
type Profile = (typeof ALLOWED_PROFILES)[number];

interface Candidate {
  id: string;
  coord: [number, number];
}

interface Body {
  from?: unknown;
  candidates?: unknown;
  profile?: unknown;
}

function isCoord(v: unknown): v is [number, number] {
  return (
    Array.isArray(v) &&
    v.length === 2 &&
    typeof v[0] === "number" &&
    typeof v[1] === "number" &&
    Number.isFinite(v[0]) &&
    Number.isFinite(v[1])
  );
}

function isCandidate(v: unknown): v is Candidate {
  return (
    typeof v === "object" &&
    v !== null &&
    typeof (v as Record<string, unknown>).id === "string" &&
    isCoord((v as Record<string, unknown>).coord)
  );
}

// Matrix API: для driving-traffic — лимит 10 destinations за запрос.
const BATCH = 9;

interface MatrixResponse {
  code?: string;
  durations?: (number | null)[][];
  distances?: (number | null)[][];
}

async function callMatrix(
  from: [number, number],
  batch: Candidate[],
  profile: Profile,
  token: string,
): Promise<MatrixResponse> {
  const coords = [from, ...batch.map((c) => c.coord)]
    .map(([lon, lat]) => `${lon},${lat}`)
    .join(";");
  const destinations = batch.map((_, i) => i + 1).join(";");
  const url =
    `https://api.mapbox.com/directions-matrix/v1/mapbox/${profile}/${coords}` +
    `?sources=0&destinations=${destinations}` +
    `&annotations=duration,distance&access_token=${token}`;
  const res = await fetch(url, { cache: "no-store" });
  return res.json() as Promise<MatrixResponse>;
}

export async function POST(req: NextRequest) {
  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return NextResponse.json({ error: "Невалидный JSON" }, { status: 400 });
  }

  if (!isCoord(body.from)) {
    return NextResponse.json(
      { error: "from обязателен, формат [lon, lat]" },
      { status: 400 },
    );
  }

  if (!Array.isArray(body.candidates) || body.candidates.length === 0) {
    return NextResponse.json(
      { error: "candidates обязателен, минимум 1" },
      { status: 400 },
    );
  }
  if (!body.candidates.every(isCandidate)) {
    return NextResponse.json(
      { error: "Каждый candidate должен иметь { id, coord: [lon,lat] }" },
      { status: 400 },
    );
  }

  const profileRaw = (body.profile ?? "driving-traffic") as string;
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
      { error: "Mapbox token не сконфигурирован" },
      { status: 500 },
    );
  }

  const from = body.from;
  const candidates = body.candidates;

  // Бьём на батчи по BATCH штук, чтобы уложиться в лимит destinations + source = 10
  const batches: Candidate[][] = [];
  for (let i = 0; i < candidates.length; i += BATCH) {
    batches.push(candidates.slice(i, i + BATCH));
  }

  try {
    const responses = await Promise.all(
      batches.map((b) => callMatrix(from, b, profile, token)),
    );

    const ranked: {
      id: string;
      coord: [number, number];
      durationMin: number;
      distanceKm: number;
    }[] = [];

    responses.forEach((resp, batchIdx) => {
      if (resp.code !== "Ok") return;
      const durations = resp.durations?.[0] ?? [];
      const distances = resp.distances?.[0] ?? [];
      batches[batchIdx].forEach((cand, i) => {
        const sec = durations[i];
        const meters = distances[i];
        if (typeof sec !== "number" || typeof meters !== "number") return;
        ranked.push({
          id: cand.id,
          coord: cand.coord,
          durationMin: Math.round(sec / 60),
          distanceKm: +(meters / 1000).toFixed(1),
        });
      });
    });

    if (ranked.length === 0) {
      return NextResponse.json(
        { error: "Не удалось рассчитать ни одного маршрута" },
        { status: 404 },
      );
    }

    ranked.sort((a, b) => a.durationMin - b.durationMin);
    return NextResponse.json({ ranked });
  } catch {
    return NextResponse.json(
      { error: "Ошибка запроса к Mapbox" },
      { status: 502 },
    );
  }
}
